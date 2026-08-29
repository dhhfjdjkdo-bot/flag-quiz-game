import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  onSnapshot,
  collection,
  query,
  orderBy,
  limit,
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

// Initialize Firebase App singleton
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || undefined);

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Providers
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
});

export const facebookProvider = new FacebookAuthProvider();

/**
 * Sign in with Google Popup (Official Google Account Chooser)
 * If popup is blocked by browser/iframe, falls back seamlessly to redirect or returns error.
 */
export async function signInWithGoogleReal() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return { success: true, user: result.user };
  } catch (error: any) {
    console.warn("Google popup signIn error:", error);
    // If popup was blocked or failed in iframe, try redirect or pass message
    if (error.code === "auth/popup-blocked" || error.code === "auth/popup-closed-by-user") {
      return { success: false, error: error.message, code: error.code };
    }
    return { success: false, error: error.message || "Erreur de connexion Google", code: error.code };
  }
}

/**
 * Sign in with Facebook Popup
 */
export async function signInWithFacebookReal() {
  try {
    const result = await signInWithPopup(auth, facebookProvider);
    return { success: true, user: result.user };
  } catch (error: any) {
    console.warn("Facebook popup signIn error:", error);
    return { success: false, error: error.message || "Erreur de connexion Facebook", code: error.code };
  }
}

/**
 * Sign out
 */
export async function signOutReal() {
  try {
    await firebaseSignOut(auth);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * Sync user profile to Firestore cloud database
 */
export async function syncUserProfileToFirestore(userProfile: any) {
  if (!userProfile) return;
  const docId = userProfile.id || (userProfile.email ? userProfile.email.replace(/[.@]/g, "_") : "user_" + Date.now());
  try {
    const userRef = doc(db, "users", docId);
    await setDoc(
      userRef,
      {
        ...userProfile,
        id: docId,
        updatedAt: Date.now(),
      },
      { merge: true }
    );

    // If email exists, also sync by email slug so lookups by email find exact ban and VIP status
    if (userProfile.email) {
      const emailSlug = userProfile.email.toLowerCase().replace(/[.@]/g, "_");
      if (emailSlug !== docId) {
        const emailRef = doc(db, "users", emailSlug);
        await setDoc(
          emailRef,
          {
            ...userProfile,
            id: emailSlug,
            updatedAt: Date.now(),
          },
          { merge: true }
        );
      }
    }
  } catch (err) {
    console.warn("Firestore syncUserProfile error:", err);
  }
}

/**
 * Fetch user profile from Firestore cloud database
 */
export async function fetchUserProfileFromFirestore(userId: string) {
  try {
    const userRef = doc(db, "users", userId);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data();
    }
    return null;
  } catch (err) {
    console.warn("Firestore fetchUserProfile error:", err);
    return null;
  }
}

/**
 * Real-time listener for current logged-in user profile (for instant ban detection and VIP receipt)
 */
export function listenToUserProfileRealtime(
  userId: string,
  email: string | undefined,
  onUpdate: (data: any) => void
) {
  if (!userId && !email) return () => {};

  const cleanUserId = userId || (email ? email.toLowerCase().replace(/[.@]/g, "_") : "");
  try {
    const userRef = doc(db, "users", cleanUserId);
    const unsubscribe = onSnapshot(
      userRef,
      (docSnap) => {
        if (docSnap.exists()) {
          onUpdate(docSnap.data());
        }
      },
      (error) => {
        console.warn("Real-time user listener warning:", error);
      }
    );
    return unsubscribe;
  } catch (err) {
    console.warn("listenToUserProfileRealtime failed:", err);
    return () => {};
  }
}

/**
 * Fetch all registered users from Firestore for the Admin Panel
 */
export async function getAllUsersFromFirestore() {
  try {
    const snap = await getDocs(collection(db, "users"));
    const users: any[] = [];
    snap.forEach((d) => {
      users.push({ id: d.id, ...d.data() });
    });
    return users;
  } catch (err) {
    console.warn("Firestore getAllUsers error:", err);
    return [];
  }
}

/**
 * Update user ban / VIP / role status directly in Firestore
 */
export async function updateUserInFirestore(userId: string, updates: Record<string, any>) {
  try {
    const userRef = doc(db, "users", userId);
    await setDoc(userRef, { ...updates, updatedAt: Date.now() }, { merge: true });
    return true;
  } catch (err) {
    console.warn("Firestore updateUser error:", err);
    return false;
  }
}

