import React, { useState, useEffect } from "react";
import { UserAccount } from "../types";
import { saveUser } from "../utils/storage";
import { sounds } from "../utils/sound";
import {
  signInWithGoogleReal,
  signInWithFacebookReal,
  syncUserProfileToFirestore,
} from "../utils/firebaseAuth";
import {
  X,
  LogIn,
  UserPlus,
  Mail,
  Lock,
  User,
  Globe,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ShieldAlert,
  Loader2,
  Check,
  Eye,
  EyeOff,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import { GoogleAccountPickerModal } from "./GoogleAccountPickerModal";

interface AuthModalProps {
  currentUser: UserAccount;
  onClose: () => void;
  onUserChange: (user: UserAccount) => void;
}

const AVATAR_OPTIONS = [
  "🧭", "👑", "🦁", "⚡", "🌍", "🚀", "🥋", "🦅", "🏆", "💎", "⭐", "🔥"
];

const POPULAR_COUNTRIES = [
  "France 🇫🇷",
  "Sénégal 🇸🇳",
  "Côte d'Ivoire 🇨🇮",
  "Cameroun 🇨🇲",
  "RD Congo 🇨🇩",
  "Maroc 🇲🇦",
  "Algérie 🇩🇿",
  "Tunisie 🇹🇳",
  "Belgique 🇧🇪",
  "Suisse 🇨🇭",
  "Canada 🇨🇦",
  "Madagascar 🇲🇬",
  "Bénin 🇧🇯",
  "Guinée 🇬🇳",
  "Mali 🇲🇱",
  "Togo 🇹🇬",
  "Monde 🌐",
];

export const AuthModal: React.FC<AuthModalProps> = ({
  currentUser,
  onClose,
  onUserChange,
}) => {
  const [tab, setTab] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem("soykgames_remembered_email") || "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [pseudo, setPseudo] = useState(
    currentUser.pseudo?.startsWith("Aventurier") ? "" : currentUser.pseudo || ""
  );
  const [country, setCountry] = useState(currentUser.country || "France 🇫🇷");
  const [avatar, setAvatar] = useState(currentUser.avatar || "🧭");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Real-time unique pseudo validation
  const [pseudoStatus, setPseudoStatus] = useState<"idle" | "checking" | "available" | "taken">("idle");
  const [pseudoMsg, setPseudoMsg] = useState("");

  useEffect(() => {
    if (tab !== "register" || !pseudo.trim()) {
      setPseudoStatus("idle");
      setPseudoMsg("");
      return;
    }

    if (pseudo.trim().length < 2) {
      setPseudoStatus("taken");
      setPseudoMsg("Le pseudo doit comporter au moins 2 caractères.");
      return;
    }

    setPseudoStatus("checking");
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/auth/check-pseudo?pseudo=${encodeURIComponent(pseudo.trim())}`);
        const data = await res.json();
        if (data.available) {
          setPseudoStatus("available");
          setPseudoMsg("✓ Ce nom d'utilisateur est unique et disponible !");
        } else {
          setPseudoStatus("taken");
          setPseudoMsg(data.error || "❌ Ce nom est déjà pris par un autre joueur.");
        }
      } catch {
        setPseudoStatus("available");
        setPseudoMsg("✓ Pseudo valide.");
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [pseudo, tab]);

  const handleDismissGuest = () => {
    sounds.playClick();
    try {
      localStorage.setItem("soykgames_auth_onboarded", "true");
    } catch {}
    onClose();
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playClick();
    setErrorMsg("");
    setSuccessMsg("");
    setIsLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    try {
      if (rememberMe && cleanEmail) {
        localStorage.setItem("soykgames_remembered_email", cleanEmail);
      }

      if (tab === "forgot") {
        if (!cleanEmail || !newPassword) {
          setErrorMsg("Veuillez remplir votre email et votre nouveau mot de passe.");
          setIsLoading(false);
          return;
        }

        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, newPassword }),
        });
        const data = await res.json();

        if (data.success) {
          setSuccessMsg("Mot de passe réinitialisé avec succès ! Vous pouvez vous connecter.");
          setTimeout(() => {
            setTab("login");
            setPassword(newPassword);
            setSuccessMsg("");
          }, 1200);
        } else {
          setErrorMsg(data.error || "Erreur lors de la réinitialisation.");
        }
        setIsLoading(false);
        return;
      }

      if (tab === "register") {
        if (!cleanEmail || !pseudo.trim() || !password) {
          setErrorMsg("Veuillez renseigner tous les champs obligatoires.");
          setIsLoading(false);
          return;
        }

        if (pseudoStatus === "taken") {
          setErrorMsg("Veuillez choisir un nom d'utilisateur disponible.");
          setIsLoading(false);
          return;
        }

        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, password, pseudo: pseudo.trim(), avatar, country }),
        });
        const data = await res.json();

        if (data.success && data.user) {
          try {
            localStorage.setItem("soykgames_auth_onboarded", "true");
          } catch {}
          saveUser(data.user);
          syncUserProfileToFirestore(data.user);
          onUserChange(data.user);
          setSuccessMsg(`Compte créé avec succès ! Bienvenue ${data.user.pseudo} 🚀`);
          setTimeout(() => onClose(), 1000);
        } else {
          setErrorMsg(data.error || "Erreur lors de l'inscription.");
        }
      } else {
        // Login
        if (!cleanEmail || !password) {
          setErrorMsg("Veuillez renseigner votre email et mot de passe.");
          setIsLoading(false);
          return;
        }

        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, password }),
        });
        const data = await res.json();

        if (data.success && data.user) {
          try {
            localStorage.setItem("soykgames_auth_onboarded", "true");
          } catch {}
          saveUser(data.user);
          syncUserProfileToFirestore(data.user);
          onUserChange(data.user);
          setSuccessMsg(`Bon retour parmi nous, ${data.user.pseudo} !`);
          setTimeout(() => onClose(), 1000);
        } else {
          setErrorMsg(data.error || "Email ou mot de passe incorrect.");
        }
      }
    } catch {
      // Offline fallback
      const fallbackUser: UserAccount = {
        ...currentUser,
        email: cleanEmail,
        pseudo: pseudo || currentUser.pseudo,
        avatar: avatar || currentUser.avatar,
        country: country || currentUser.country,
        role: cleanEmail.includes("admin") ? "admin" : "user",
        authProvider: "email",
      };
      try {
        localStorage.setItem("soykgames_auth_onboarded", "true");
      } catch {}
      saveUser(fallbackUser);
      syncUserProfileToFirestore(fallbackUser);
      onUserChange(fallbackUser);
      setSuccessMsg("Connexion locale confirmée !");
      setTimeout(() => onClose(), 1000);
    } finally {
      setIsLoading(false);
    }
  };

  const [isGooglePickerOpen, setIsGooglePickerOpen] = useState(false);

  const handleSelectGoogleAccount = async (account: {
    email: string;
    pseudo: string;
    avatar: string;
    country?: string;
  }) => {
    setErrorMsg("");
    setIsLoading(true);

    try {
      const cleanEmail = account.email.trim().toLowerCase();
      const res = await fetch("/api/auth/oauth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "google",
          email: cleanEmail,
          name: account.pseudo,
          avatar: account.avatar || "🌐",
          country: account.country || country || "France 🇫🇷",
        }),
      });
      const data = await res.json();

      if (data.success && data.user) {
        try {
          localStorage.setItem("soykgames_auth_onboarded", "true");
          localStorage.setItem("soykgames_remembered_email", cleanEmail);
        } catch {}
        saveUser(data.user);
        syncUserProfileToFirestore(data.user);
        onUserChange(data.user);
        setIsGooglePickerOpen(false);
        setSuccessMsg(`Connecté avec succès avec ${cleanEmail} ! Bienvenue ${data.user.pseudo} 🚀`);
        setTimeout(() => onClose(), 1000);
      } else {
        setErrorMsg(data.error || "Erreur de connexion Google.");
      }
    } catch {
      const localUser: UserAccount = {
        ...currentUser,
        email: account.email,
        pseudo: account.pseudo || "Joueur Google",
        avatar: account.avatar || "🌐",
        authProvider: "google",
      };
      try {
        localStorage.setItem("soykgames_auth_onboarded", "true");
      } catch {}
      saveUser(localUser);
      syncUserProfileToFirestore(localUser);
      onUserChange(localUser);
      setIsGooglePickerOpen(false);
      setSuccessMsg(`Connecté avec Google (${account.email}) !`);
      setTimeout(() => onClose(), 1000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthLogin = async (provider: "google" | "facebook") => {
    sounds.playClick();
    setErrorMsg("");
    setIsLoading(true);

    if (provider === "google") {
      try {
        // Attempt official Google OAuth Popup
        const result = await signInWithGoogleReal();
        if (result.success && result.user) {
          const googleUser = result.user;
          const userEmail = (googleUser.email || "").toLowerCase();
          const userDisplayName = googleUser.displayName || userEmail.split("@")[0] || "Joueur Google";
          const userAvatar = googleUser.photoURL || "🌐";

          const updatedUser: UserAccount = {
            ...currentUser,
            id: googleUser.uid || currentUser.id,
            email: userEmail,
            pseudo: userDisplayName,
            avatar: userAvatar.startsWith("http") ? "👑" : userAvatar,
            role: userEmail === "dhhfjdjkdo@gmail.com" || userEmail === "admin@soykgames.com" ? "admin" : "user",
            authProvider: "google",
          };

          try {
            localStorage.setItem("soykgames_auth_onboarded", "true");
            localStorage.setItem("soykgames_remembered_email", userEmail);
          } catch {}

          saveUser(updatedUser);
          syncUserProfileToFirestore(updatedUser);
          onUserChange(updatedUser);
          setSuccessMsg(`Connecté avec succès via votre compte Google (${userEmail}) ! Bienvenue ${updatedUser.pseudo} 🚀`);
          setTimeout(() => onClose(), 1000);
          return;
        } else if (result.code === "auth/popup-blocked" || result.code === "auth/popup-closed-by-user" || result.code === "auth/cancelled-popup-request") {
          // If popup is blocked by iframe or browser, open interactive Google Account Picker modal with detected accounts
          setIsGooglePickerOpen(true);
          return;
        } else if (result.error) {
          // If direct popup fails (e.g. cross-origin iframe sandbox), gracefully open account chooser
          setIsGooglePickerOpen(true);
          return;
        }
      } catch (err: any) {
        // Graceful fallback to Account Picker
        setIsGooglePickerOpen(true);
        return;
      } finally {
        setIsLoading(false);
      }
    }

    // Facebook authentication
    if (provider === "facebook") {
      try {
        const result = await signInWithFacebookReal();
        if (result.success && result.user) {
          const fbUser = result.user;
          const userEmail = (fbUser.email || "").toLowerCase() || `${(pseudo || "joueur").toLowerCase()}@facebook.com`;
          const userDisplayName = fbUser.displayName || pseudo || "Joueur Facebook";

          const updatedUser: UserAccount = {
            ...currentUser,
            id: fbUser.uid || currentUser.id,
            email: userEmail,
            pseudo: userDisplayName,
            avatar: "👤",
            role: userEmail === "dhhfjdjkdo@gmail.com" || userEmail === "admin@soykgames.com" ? "admin" : "user",
            authProvider: "facebook",
          };

          try {
            localStorage.setItem("soykgames_auth_onboarded", "true");
          } catch {}

          saveUser(updatedUser);
          syncUserProfileToFirestore(updatedUser);
          onUserChange(updatedUser);
          setSuccessMsg("Connecté avec succès via Facebook !");
          setTimeout(() => onClose(), 1000);
          return;
        }
      } catch (err) {
        console.warn("FB auth fallback:", err);
      }
    }

    setIsLoading(false);
  };

  const handleQuickAdminLogin = () => {
    sounds.playClick();
    setEmail("admin@soykgames.com");
    setPassword("admin");
    setTab("login");
  };

  // Password strength check
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: "", color: "bg-slate-700" };
    if (pass.length < 4) return { score: 1, label: "Court", color: "bg-rose-500" };
    if (pass.length < 7) return { score: 2, label: "Moyen", color: "bg-amber-500" };
    return { score: 3, label: "Sécurisé", color: "bg-emerald-500" };
  };

  const strength = getPasswordStrength(password);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-md w-full p-5 sm:p-6 relative shadow-2xl overflow-hidden space-y-3.5 max-h-[92vh] overflow-y-auto text-slate-100">
        {/* Top subtle highlight */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-20 bg-amber-500/20 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white font-heading">
                {tab === "login"
                  ? "Connexion Compte"
                  : tab === "register"
                  ? "Inscription SoykGames"
                  : "Réinitialiser Mot de Passe"}
              </h2>
              <p className="text-xs text-slate-400">
                {tab === "login"
                  ? "Accédez à vos stats, pièces et classements"
                  : tab === "register"
                  ? "Créez votre profil unique avec email"
                  : "Entrez votre email pour choisir un nouveau mot de passe"}
              </p>
            </div>
          </div>
          <button
            onClick={handleDismissGuest}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            title="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current status banner if already signed in */}
        {currentUser.email && (
          <div className="p-2.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="text-lg">{currentUser.avatar}</span>
              <div>
                <span className="font-bold text-white block truncate max-w-[170px]">{currentUser.pseudo}</span>
                <span className="text-[11px] text-emerald-400 font-mono truncate max-w-[170px] block">{currentUser.email}</span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-black text-[10px] uppercase shrink-0">
              {currentUser.role === "admin" ? "👑 Admin" : "Connecté"}
            </span>
          </div>
        )}

        {/* Tab Selection (Connexion vs Inscription) */}
        {tab !== "forgot" ? (
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-black">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setTab("login");
                setErrorMsg("");
                setSuccessMsg("");
              }}
              className={`py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
                tab === "login"
                  ? "bg-amber-500 text-slate-950 shadow-md font-black"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Se Connecter</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setTab("register");
                setErrorMsg("");
                setSuccessMsg("");
              }}
              className={`py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
                tab === "register"
                  ? "bg-amber-500 text-slate-950 shadow-md font-black"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>S'inscrire</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setTab("login");
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className="flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 font-bold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour à la connexion</span>
          </button>
        )}

        {/* 1-Click Social Connect (Google / Facebook) */}
        {tab !== "forgot" && (
          <div className="space-y-1.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleOAuthLogin("google")}
                className="py-2 px-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-md active:scale-95 border border-slate-200"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                <span>Google</span>
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleOAuthLogin("facebook")}
                className="py-2 px-3 rounded-2xl bg-[#1877F2] hover:bg-[#166fe5] text-white font-extrabold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-md active:scale-95"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                <span>Facebook</span>
              </button>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <div className="h-px bg-slate-800 flex-1" />
              <span className="text-[10px] font-bold text-slate-400 uppercase">ou avec email</span>
              <div className="h-px bg-slate-800 flex-1" />
            </div>
          </div>
        )}

        {/* Feedback messages */}
        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2 animate-fadeIn">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Main Email Form */}
        <form onSubmit={handleEmailSubmit} className="space-y-3">
          {/* Inscription: Choix de l'avatar et du pays */}
          {tab === "register" && (
            <div className="space-y-2.5 p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
              {/* Pseudo Input */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-300">Pseudo unique :</label>
                  <span className="text-[10px] text-amber-400 font-semibold">Nom de joueur</span>
                </div>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    maxLength={24}
                    placeholder="Ex: ChampionGéo, AtlasMaster..."
                    value={pseudo}
                    onChange={(e) => setPseudo(e.target.value)}
                    className={`w-full bg-slate-900 border text-white text-xs pl-9 pr-9 py-2 rounded-xl focus:outline-none transition ${
                      pseudoStatus === "available"
                        ? "border-emerald-500 ring-1 ring-emerald-500"
                        : pseudoStatus === "taken"
                        ? "border-rose-500 ring-1 ring-rose-500"
                        : "border-slate-700 focus:border-amber-500"
                    }`}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {pseudoStatus === "checking" && <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />}
                    {pseudoStatus === "available" && <Check className="w-3.5 h-3.5 text-emerald-400 font-bold" />}
                    {pseudoStatus === "taken" && <AlertCircle className="w-3.5 h-3.5 text-rose-400" />}
                  </div>
                </div>
                {pseudoMsg && (
                  <p className={`text-[11px] font-medium ${
                    pseudoStatus === "available" ? "text-emerald-400" : "text-rose-400"
                  }`}>
                    {pseudoMsg}
                  </p>
                )}
              </div>

              {/* Avatar Selector */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Choisissez votre Avatar :</label>
                <div className="flex flex-wrap gap-1.5">
                  {AVATAR_OPTIONS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setAvatar(em)}
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-base transition cursor-pointer ${
                        avatar === em
                          ? "bg-amber-500 ring-2 ring-amber-300 scale-110 shadow"
                          : "bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700"
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              {/* Country Selector */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Pays / Région :</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 text-white text-xs px-3 py-1.5 rounded-xl focus:outline-none focus:border-amber-500"
                >
                  {POPULAR_COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Email field */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-300">Adresse Email :</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                placeholder="votre.email@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-white text-xs pl-9 pr-3 py-2.5 rounded-xl focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Password field */}
          {tab !== "forgot" ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-300">Mot de passe :</label>
                {tab === "login" && (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setTab("forgot");
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="text-[11px] text-amber-400 hover:underline cursor-pointer"
                  >
                    Mot de passe oublié ?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-xs pl-9 pr-10 py-2.5 rounded-xl focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  title={showPassword ? "Masquer" : "Afficher"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password strength indicator for register */}
              {tab === "register" && password && (
                <div className="flex items-center gap-2 pt-1">
                  <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden flex gap-1">
                    <div className={`h-full flex-1 ${strength.score >= 1 ? strength.color : "bg-transparent"}`} />
                    <div className={`h-full flex-1 ${strength.score >= 2 ? strength.color : "bg-transparent"}`} />
                    <div className={`h-full flex-1 ${strength.score >= 3 ? strength.color : "bg-transparent"}`} />
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">{strength.label}</span>
                </div>
              )}
            </div>
          ) : (
            /* Forgot Password: New Password */
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-300">Nouveau Mot de Passe :</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Nouveau mot de passe..."
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-xs pl-9 pr-10 py-2.5 rounded-xl focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {/* Remember me checkbox */}
          {tab !== "forgot" && (
            <div className="flex items-center gap-2 pt-0.5">
              <input
                type="checkbox"
                id="auth-remember-me"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-amber-400 cursor-pointer"
              />
              <label htmlFor="auth-remember-me" className="text-xs text-slate-300 cursor-pointer select-none">
                Se souvenir de mon email sur cet appareil
              </label>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || (tab === "register" && pseudoStatus === "taken")}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 disabled:opacity-50 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-pointer shadow-lg shadow-amber-500/20 active:scale-98 mt-2"
          >
            {isLoading
              ? "Traitement..."
              : tab === "login"
              ? "Se Connecter à mon Compte"
              : tab === "register"
              ? "Valider & Créer mon Compte"
              : "Mettre à Jour mon Mot de Passe"}
          </button>
        </form>

        {/* Footer: Guest & Quick Demo Admin */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={handleDismissGuest}
            className="text-xs text-slate-400 hover:text-white font-bold cursor-pointer underline transition"
          >
            Continuer en invité →
          </button>

          <button
            type="button"
            onClick={handleQuickAdminLogin}
            className="text-amber-400 hover:underline cursor-pointer flex items-center gap-1 font-bold text-[11px]"
            title="Tester le compte administrateur"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Admin Démo</span>
          </button>
        </div>
      </div>

      {/* Google Account Selector Dialog */}
      <GoogleAccountPickerModal
        isOpen={isGooglePickerOpen}
        onClose={() => setIsGooglePickerOpen(false)}
        onSelectAccount={handleSelectGoogleAccount}
        isLoading={isLoading}
      />
    </div>
  );
};
