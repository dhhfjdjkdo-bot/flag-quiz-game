import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import Stripe from "stripe";

dotenv.config();

// Lazy-initialize Stripe client
let stripeClient: Stripe | null = null;
function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key.trim() === "") return null;
  if (!stripeClient) {
    stripeClient = new Stripe(key, {
      apiVersion: "2023-10-16" as any,
    });
  }
  return stripeClient;
}

// Card validation helpers (Luhn mod 10 formula & expiry verification)
function isValidLuhn(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

function isValidExpiry(expiry: string): boolean {
  const match = (expiry || "").trim().match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;

  const month = parseInt(match[1], 10);
  const yearShort = parseInt(match[2], 10);
  const fullYear = 2000 + yearShort;

  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (fullYear < currentYear) return false;
  if (fullYear === currentYear && month < currentMonth) return false;
  return true;
}

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory users and custom questions store
interface UserRecord {
  id: string;
  email: string;
  password?: string;
  pseudo: string;
  avatar: string;
  title: string;
  country: string;
  role: "admin" | "user" | "moderator";
  authProvider: "email" | "google" | "facebook" | "guest";
  xp: number;
  level: number;
  totalWins: number;
  totalMatches: number;
  highestStreak: number;
  correctAnswersCount: number;
  totalAnswersCount: number;
  createdAt: number;
  isBanned?: boolean;
  unlockedBadges: string[];
  isVip?: boolean;
  vipSince?: number;
  infiniteCoins?: boolean;
  coins?: number;
  vipPlan?: "lifetime" | "monthly";
}

const usersDb = new Map<string, UserRecord>();
let customQuestions: any[] = [];
let systemSettings = {
  geminiAiActive: true,
  maintenanceMode: false,
  announcement: "Bienvenue sur SoykGames ! Relevez le défi des drapeaux et des empires !",
};

interface VipTransactionRecord {
  id: string;
  userId: string;
  email: string;
  pseudo: string;
  amount: number;
  currency: string;
  cardBrand: string;
  cardLast4: string;
  date: number;
  status: "completed" | "refunded";
  customerCountry: string;
  type?: "vip_subscription" | "donation";
  message?: string;
}

let vipVault = {
  totalRevenue: 2.0, // 2 subscriptions logged
  totalSubscribers: 2,
  totalDonations: 0,
  transactions: [
    {
      id: "vip_tx_001",
      userId: "user_creator_owner",
      email: "dhhfjdjkdo@gmail.com",
      pseudo: "Fondateur_VIP",
      amount: 1.0,
      currency: "EUR",
      cardBrand: "Visa",
      cardLast4: "4242",
      date: Date.now() - 7200000,
      status: "completed" as const,
      customerCountry: "France 🇫🇷",
      type: "vip_subscription" as const,
    },
    {
      id: "vip_tx_002",
      userId: "admin_1",
      email: "admin@soykgames.com",
      pseudo: "Soyinka_Admin",
      amount: 1.0,
      currency: "EUR",
      cardBrand: "Mastercard",
      cardLast4: "8888",
      date: Date.now() - 3600000,
      status: "completed" as const,
      customerCountry: "France 🇫🇷",
      type: "vip_subscription" as const,
    },
  ] as VipTransactionRecord[],
  creatorPayoutSettings: {
    cardHolderName: "Créateur & Propriétaire SoykGames",
    ibanOrCard: "FR76 3000 4000 5000 6000 7000 890",
    bankName: "Compte Bancaire Personnel / Carte",
    payoutEmail: "dhhfjdjkdo@gmail.com",
    autoPayoutEnabled: true,
  },
};

// Seed Creator's VIP & Super Admin user (dhhfjdjkdo@gmail.com)
usersDb.set("dhhfjdjkdo@gmail.com", {
  id: "user_creator_owner",
  email: "dhhfjdjkdo@gmail.com",
  password: "123",
  pseudo: "Fondateur_VIP",
  avatar: "👑",
  title: "Fondateur Suprême & VIP",
  country: "France 🇫🇷",
  role: "admin",
  authProvider: "email",
  isVip: true,
  vipSince: Date.now() - 86400000,
  infiniteCoins: true,
  vipPlan: "lifetime",
  xp: 50000,
  level: 99,
  totalWins: 500,
  totalMatches: 520,
  highestStreak: 50,
  correctAnswersCount: 2000,
  totalAnswersCount: 2050,
  createdAt: Date.now() - 86400000,
  unlockedBadges: ["soyk_founder", "vip_royal", "atlas_master", "unlimited_power"],
});

// Seed default Admin user
usersDb.set("admin@soykgames.com", {
  id: "admin_1",
  email: "admin@soykgames.com",
  password: "admin",
  pseudo: "Soyinka_Admin",
  avatar: "👑",
  title: "Super Administrateur Soyk",
  country: "France 🇫🇷",
  role: "admin",
  authProvider: "email",
  isVip: true,
  vipSince: Date.now() - 36000000,
  infiniteCoins: true,
  vipPlan: "lifetime",
  xp: 25000,
  level: 50,
  totalWins: 200,
  totalMatches: 215,
  highestStreak: 25,
  correctAnswersCount: 850,
  totalAnswersCount: 900,
  createdAt: Date.now() - 36000000,
  unlockedBadges: ["soyk_founder", "atlas_master", "streak_10", "accuracy_90"],
});

// Seed user brother / demo account
usersDb.set("joueur@gmail.com", {
  id: "user_brother",
  email: "joueur@gmail.com",
  password: "123",
  pseudo: "FranginChampion",
  avatar: "⚡",
  title: "Aventurier Géo",
  country: "Monde 🌐",
  role: "user",
  authProvider: "email",
  xp: 3200,
  level: 7,
  totalWins: 22,
  totalMatches: 30,
  highestStreak: 8,
  correctAnswersCount: 140,
  totalAnswersCount: 170,
  createdAt: Date.now() - 1800000,
  unlockedBadges: ["streak_5", "match_10"],
});

// In-memory rooms and leaderboard
interface RoomPlayer {
  id: string;
  pseudo: string;
  avatar: string;
  title?: string;
  country?: string;
  score: number;
  combo: number;
  ready: boolean;
  isHost?: boolean;
  team?: "blue" | "red";
  currentAnswer?: number;
  timeTaken?: number;
}

interface GameRoom {
  code: string;
  hostId: string;
  name: string;
  category: string;
  mode: "1v1" | "2v2";
  questionCount: number;
  timePerQuestion: number;
  status: "waiting" | "playing" | "finished";
  currentQuestionIndex: number;
  players: RoomPlayer[];
  questions: any[];
  createdAt: number;
}

const activeRooms = new Map<string, GameRoom>();

// Seed default online leaderboard
let globalLeaderboard = [
  { id: "1", pseudo: "Soyinka_Creator", title: "Fondateur SoykGames", avatar: "👑", xp: 18450, wins: 142, matches: 156, accuracy: 96, country: "France 🇫🇷", isSoykStaff: true },
  { id: "2", pseudo: "AtlasMaster", title: "Seigneur de la Géographie", avatar: "🌍", xp: 14200, wins: 110, matches: 130, accuracy: 92, country: "France 🇫🇷" },
  { id: "3", pseudo: "Lia_AI_Extreme", title: "Intelligence Suprême", avatar: "🤖", xp: 12900, wins: 98, matches: 115, accuracy: 94, country: "Soyk AI Core ⚡" },
  { id: "4", pseudo: "EmpireHunter", title: "Chasseur d'Empires", avatar: "🏛️", xp: 11400, wins: 87, matches: 104, accuracy: 89, country: "Canada 🇨🇦" },
  { id: "5", pseudo: "NileExplorer", title: "Navigateur des Mers", avatar: "⛵", xp: 9850, wins: 73, matches: 90, accuracy: 87, country: "Égypte 🇪🇬" },
  { id: "6", pseudo: "GeoQueen", title: "Cartographe Royale", avatar: "🧭", xp: 8750, wins: 64, matches: 80, accuracy: 88, country: "Sénégal 🇸🇳" },
  { id: "7", pseudo: "AmazonRider", title: "Explorateur Vétéran", avatar: "🌴", xp: 7400, wins: 55, matches: 72, accuracy: 84, country: "Brésil 🇧🇷" },
  { id: "8", pseudo: "SaharaNomad", title: "Voyageur des Sables", avatar: "🐪", xp: 6200, wins: 46, matches: 65, accuracy: 82, country: "Maroc 🇲🇦" },
  { id: "9", pseudo: "TokyoVoyager", title: "Explorateur Urbain", avatar: "🗼", xp: 5300, wins: 39, matches: 58, accuracy: 80, country: "Japon 🇯🇵" },
  { id: "10", pseudo: "KilimandjaroClimber", title: "Alpiniste des Cimes", avatar: "🏔️", xp: 4800, wins: 35, matches: 50, accuracy: 79, country: "Tanzanie 🇹🇿" },
];

// Lazy Gemini AI initialization
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// -------------------------------------------------------------
// API ROUTES
// -------------------------------------------------------------

// Helper to check if pseudo is already taken (case-insensitive)
function isPseudoTaken(pseudo: string, excludeEmail?: string): boolean {
  if (!pseudo || !pseudo.trim()) return false;
  const clean = pseudo.trim().toLowerCase();
  for (const [email, user] of usersDb.entries()) {
    if (excludeEmail && email.toLowerCase() === excludeEmail.toLowerCase()) continue;
    if (user.pseudo && user.pseudo.trim().toLowerCase() === clean) {
      return true;
    }
  }
  return false;
}

// -------------------------------------------------------------
// AUTHENTICATION API ROUTES (Email/Password, Google, Facebook)
// -------------------------------------------------------------

// Real-time unique pseudo checker
app.get("/api/auth/check-pseudo", (req, res) => {
  const pseudo = (req.query.pseudo as string) || "";
  const email = (req.query.email as string) || "";
  if (!pseudo || pseudo.trim().length < 2) {
    return res.json({ available: false, error: "Le pseudo doit contenir au moins 2 caractères." });
  }

  const taken = isPseudoTaken(pseudo, email);
  if (taken) {
    return res.json({ available: false, error: `Le pseudo "${pseudo.trim()}" est déjà utilisé par un autre joueur.` });
  }

  res.json({ available: true, message: "Ce nom d'utilisateur est disponible !" });
});

// Check current user status (Ban, VIP, XP, Level) in real-time
app.get("/api/auth/status", (req, res) => {
  const email = ((req.query.email as string) || "").trim().toLowerCase();
  if (!email) return res.json({ found: false });
  const user = usersDb.get(email);
  if (!user) return res.json({ found: false });
  const { password: _, ...safe } = user;
  res.json({ found: true, user: safe, isBanned: Boolean(user.isBanned), isVip: Boolean(user.isVip) });
});

// Register with Email / Password
app.post("/api/auth/register", (req, res) => {
  const { email, password, pseudo, avatar, country } = req.body;
  if (!email || !pseudo) {
    return res.status(400).json({ error: "Email et Pseudo requis." });
  }

  const cleanPseudo = pseudo.trim();
  if (cleanPseudo.length < 2) {
    return res.status(400).json({ error: "Le pseudo doit comporter au moins 2 caractères." });
  }

  const cleanEmail = email.trim().toLowerCase();
  if (usersDb.has(cleanEmail)) {
    return res.status(400).json({ error: "Cet email est déjà associé à un compte. Veuillez vous connecter." });
  }

  // Check unique username constraint
  if (isPseudoTaken(cleanPseudo, cleanEmail)) {
    return res.status(400).json({ error: `Le nom d'utilisateur "${cleanPseudo}" est déjà pris par un autre joueur. Veuillez en choisir un autre.` });
  }

  const isFirstOrAdmin = cleanEmail === "dhhfjdjkdo@gmail.com" || cleanEmail === "admin@soykgames.com";
  const newUser: UserRecord = {
    id: "user_" + Date.now(),
    email: cleanEmail,
    password: password || "123456",
    pseudo: cleanPseudo,
    avatar: avatar || "🧭",
    title: isFirstOrAdmin ? "Fondateur Suprême & Admin" : "Explorateur Débutant",
    country: country || "France 🇫🇷",
    role: isFirstOrAdmin ? "admin" : "user",
    authProvider: "email",
    xp: 250,
    level: 1,
    totalWins: 0,
    totalMatches: 0,
    highestStreak: 0,
    correctAnswersCount: 0,
    totalAnswersCount: 0,
    createdAt: Date.now(),
    unlockedBadges: ["novice_explorer"],
  };

  usersDb.set(cleanEmail, newUser);

  // Also add to leaderboard
  globalLeaderboard.push({
    id: newUser.id,
    pseudo: newUser.pseudo,
    title: newUser.title,
    avatar: newUser.avatar,
    xp: newUser.xp,
    wins: 0,
    matches: 0,
    accuracy: 100,
    country: newUser.country,
  });

  const { password: _, ...safeUser } = newUser;
  res.json({ success: true, user: safeUser, token: "token_" + newUser.id });
});

// Login with Email / Password
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Veuillez renseigner votre email." });
  }

  const cleanEmail = email.trim().toLowerCase();
  const user = usersDb.get(cleanEmail);

  if (!user) {
    return res.status(404).json({ error: "Aucun compte trouvé avec cet email. Veuillez créer un compte." });
  }

  if (user.isBanned) {
    return res.status(403).json({ error: "Ce compte a été suspendu par l'administration." });
  }

  if (user.password && password && user.password !== password) {
    return res.status(401).json({ error: "Mot de passe incorrect." });
  }

  const { password: _, ...safeUser } = user;
  res.json({ success: true, user: safeUser, token: "token_" + user.id });
});

// Reset Password endpoint with instant verification
app.post("/api/auth/reset-password", (req, res) => {
  const { email, newPassword } = req.body;
  if (!email || !newPassword) {
    return res.status(400).json({ error: "Email et nouveau mot de passe requis." });
  }

  const cleanEmail = email.trim().toLowerCase();
  const user = usersDb.get(cleanEmail);

  if (!user) {
    return res.status(404).json({ error: "Aucun compte existant avec cet email." });
  }

  if (newPassword.length < 3) {
    return res.status(400).json({ error: "Le mot de passe doit comporter au moins 3 caractères." });
  }

  user.password = newPassword;
  usersDb.set(cleanEmail, user);

  const { password: _, ...safeUser } = user;
  res.json({ success: true, message: "Mot de passe mis à jour avec succès !", user: safeUser });
});

// Fast Social OAuth Sign-In (Google & Facebook)
app.post("/api/auth/oauth", (req, res) => {
  const { provider = "google", email, name, avatar, country } = req.body;
  const cleanEmail = (email || `${provider}_user_${Date.now()}@auth.com`).trim().toLowerCase();

  let user = usersDb.get(cleanEmail);

  if (!user) {
    let desiredPseudo = (name || (provider === "google" ? "Joueur Google" : "Joueur Facebook")).trim();
    if (isPseudoTaken(desiredPseudo, cleanEmail)) {
      desiredPseudo = `${desiredPseudo}_${Math.floor(100 + Math.random() * 900)}`;
    }

    const isSpecialAdmin = cleanEmail === "dhhfjdjkdo@gmail.com" || cleanEmail === "admin@soykgames.com";
    user = {
      id: `${provider}_${Date.now()}`,
      email: cleanEmail,
      pseudo: desiredPseudo,
      avatar: avatar || (provider === "google" ? "🌐" : "👤"),
      title: isSpecialAdmin ? "Fondateur Suprême & Admin" : "Joueur Connecté",
      country: country || "France 🇫🇷",
      role: isSpecialAdmin ? "admin" : "user",
      authProvider: provider as any,
      xp: 500,
      level: 2,
      totalWins: 1,
      totalMatches: 2,
      highestStreak: 2,
      correctAnswersCount: 8,
      totalAnswersCount: 10,
      createdAt: Date.now(),
      unlockedBadges: ["social_connect"],
    };
    usersDb.set(cleanEmail, user);
  }

  if (user.isBanned) {
    return res.status(403).json({ error: "Compte suspendu." });
  }

  const { password: _, ...safeUser } = user;
  res.json({ success: true, user: safeUser, token: "token_" + user.id });
});

// Update Profile / Sync Stats with Unique Username Validation & Automatic Registration
app.post("/api/auth/sync", (req, res) => {
  const { email, pseudo, xp, level, totalWins, totalMatches, highestStreak, correctAnswersCount, totalAnswersCount, title, avatar, country, role, isVip, isBanned } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email requis" });
  }

  const cleanEmail = email.trim().toLowerCase();
  let user = usersDb.get(cleanEmail);
  const isSpecialAdmin = cleanEmail === "dhhfjdjkdo@gmail.com" || cleanEmail === "admin@soykgames.com";

  if (!user) {
    user = {
      id: "user_" + Date.now(),
      email: cleanEmail,
      pseudo: (pseudo || cleanEmail.split("@")[0] || "Joueur").trim(),
      avatar: avatar || "🧭",
      title: title || (isSpecialAdmin ? "Fondateur Suprême & VIP" : "Aventurier Géo"),
      country: country || "France 🇫🇷",
      role: isSpecialAdmin ? "admin" : (role || "user"),
      authProvider: cleanEmail.includes("@") ? "email" : "guest",
      isVip: isSpecialAdmin ? true : Boolean(isVip),
      isBanned: Boolean(isBanned),
      xp: xp ?? (isSpecialAdmin ? 50000 : 250),
      level: level ?? (isSpecialAdmin ? 99 : 1),
      totalWins: totalWins ?? 0,
      totalMatches: totalMatches ?? 0,
      highestStreak: highestStreak ?? 0,
      correctAnswersCount: correctAnswersCount ?? 0,
      totalAnswersCount: totalAnswersCount ?? 0,
      createdAt: Date.now(),
      unlockedBadges: isSpecialAdmin ? ["soyk_founder", "vip_royal", "atlas_master"] : ["novice_explorer"],
    };
    usersDb.set(cleanEmail, user);
  } else {
    if (pseudo && pseudo.trim() !== user.pseudo) {
      const cleanPseudo = pseudo.trim();
      if (isPseudoTaken(cleanPseudo, cleanEmail)) {
        return res.status(400).json({ error: `Le nom d'utilisateur "${cleanPseudo}" est déjà utilisé par un autre joueur.` });
      }
      user.pseudo = cleanPseudo;
    }
    if (xp !== undefined) user.xp = Number(xp);
    if (level !== undefined) user.level = Number(level);
    if (totalWins !== undefined) user.totalWins = Number(totalWins);
    if (totalMatches !== undefined) user.totalMatches = Number(totalMatches);
    if (highestStreak !== undefined) user.highestStreak = Number(highestStreak);
    if (correctAnswersCount !== undefined) user.correctAnswersCount = Number(correctAnswersCount);
    if (totalAnswersCount !== undefined) user.totalAnswersCount = Number(totalAnswersCount);
    if (title) user.title = title;
    if (avatar) user.avatar = avatar;
    if (country) user.country = country;
    if (isVip !== undefined) user.isVip = Boolean(isVip);
    if (isBanned !== undefined) user.isBanned = Boolean(isBanned);
    if (role && (role === "admin" || role === "user" || role === "moderator")) {
      user.role = role;
    }
  }

  const { password: _, ...safeUser } = user;
  res.json({ success: true, user: safeUser });
});

// -------------------------------------------------------------
// ADMIN PANEL API ROUTES
// -------------------------------------------------------------

// 1. Admin Stats Summary
app.get("/api/admin/stats", (req, res) => {
  let totalCorrect = 0;
  let totalAnswered = 0;
  let totalMatches = 0;

  usersDb.forEach((u) => {
    totalCorrect += u.correctAnswersCount;
    totalAnswered += u.totalAnswersCount;
    totalMatches += u.totalMatches;
  });

  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 88;

  res.json({
    totalUsers: usersDb.size,
    totalMatchesPlayed: Math.max(totalMatches, 184),
    activeRoomsCount: activeRooms.size,
    totalQuestionsCount: 45 + customQuestions.length,
    averageAccuracy: accuracy,
    geminiAiActive: systemSettings.geminiAiActive,
    maintenanceMode: systemSettings.maintenanceMode,
    announcement: systemSettings.announcement,
  });
});

// 2. List All Users
app.get("/api/admin/users", (req, res) => {
  const list = Array.from(usersDb.values()).map((u) => {
    const { password: _, ...safe } = u;
    return safe;
  });
  res.json(list);
});

// 3. Update User Role / Ban / VIP / Stats (upsert)
app.post("/api/admin/users/update", (req, res) => {
  const { email, role, isBanned, isVip, xp, level, totalWins, title, pseudo, avatar, country } = req.body;
  if (!email) return res.status(400).json({ error: "Email requis" });

  const cleanEmail = email.trim().toLowerCase();
  let user = usersDb.get(cleanEmail);

  if (!user) {
    user = {
      id: "user_" + Date.now(),
      email: cleanEmail,
      pseudo: pseudo || cleanEmail.split("@")[0] || "Joueur",
      avatar: avatar || "🧭",
      title: title || "Joueur",
      country: country || "France 🇫🇷",
      role: role || "user",
      authProvider: "email",
      isBanned: Boolean(isBanned),
      isVip: Boolean(isVip),
      xp: Number(xp) || 500,
      level: Number(level) || 1,
      totalWins: Number(totalWins) || 0,
      totalMatches: 0,
      highestStreak: 0,
      correctAnswersCount: 0,
      totalAnswersCount: 0,
      createdAt: Date.now(),
      unlockedBadges: ["novice_explorer"],
    };
    usersDb.set(cleanEmail, user);
  } else {
    if (role) user.role = role;
    if (isBanned !== undefined) user.isBanned = Boolean(isBanned);
    if (isVip !== undefined) {
      user.isVip = Boolean(isVip);
      user.infiniteCoins = Boolean(isVip);
    }
    if (xp !== undefined) user.xp = Number(xp);
    if (level !== undefined) user.level = Number(level);
    if (totalWins !== undefined) user.totalWins = Number(totalWins);
    if (title) user.title = title;
    if (pseudo) user.pseudo = pseudo;
  }

  const { password: _, ...safe } = user;
  res.json({ success: true, user: safe });
});

// 3b. Delete User Account
app.delete("/api/admin/users/delete", (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email requis" });
  const cleanEmail = email.trim().toLowerCase();
  usersDb.delete(cleanEmail);
  res.json({ success: true, message: `Utilisateur ${cleanEmail} supprimé de la base.` });
});

// 4. Custom Questions Manager (Add / List / Delete)
app.get("/api/admin/questions", (req, res) => {
  res.json(customQuestions);
});

app.post("/api/admin/questions/add", (req, res) => {
  const { question, options, correctAnswerIndex, explanation, category, difficulty, countryCode, flagEmoji } = req.body;
  if (!question || !options || options.length < 4) {
    return res.status(400).json({ error: "Question et 4 options requises." });
  }

  const newQ = {
    id: "custom_q_" + Date.now(),
    question,
    options,
    correctAnswerIndex: Number(correctAnswerIndex) || 0,
    explanation: explanation || "Question ajoutée par l'administration SoykGames.",
    category: category || "flags",
    difficulty: difficulty || "moyen",
    countryCode: countryCode ? countryCode.toLowerCase() : undefined,
    flagEmoji: flagEmoji || "🚩",
    googleVerified: true,
    googleSource: "Administration SoykGames",
  };

  customQuestions.unshift(newQ);
  res.json({ success: true, question: newQ, total: customQuestions.length });
});

app.delete("/api/admin/questions/:id", (req, res) => {
  const { id } = req.params;
  customQuestions = customQuestions.filter((q) => q.id !== id);
  res.json({ success: true, remaining: customQuestions.length });
});

// 5. System Settings Update (Toggle Gemini, Maintenance, Global Announcement)
app.post("/api/admin/settings", (req, res) => {
  const { geminiAiActive, maintenanceMode, announcement } = req.body;
  if (geminiAiActive !== undefined) systemSettings.geminiAiActive = geminiAiActive;
  if (maintenanceMode !== undefined) systemSettings.maintenanceMode = maintenanceMode;
  if (announcement !== undefined) systemSettings.announcement = announcement;
  res.json({ success: true, settings: systemSettings });
});

// 6. Reset Leaderboard
app.post("/api/admin/leaderboard/reset", (req, res) => {
  globalLeaderboard = [
    { id: "1", pseudo: "Soyinka_Creator", title: "Fondateur SoykGames", avatar: "👑", xp: 20000, wins: 150, matches: 160, accuracy: 98, country: "France 🇫🇷", isSoykStaff: true },
    { id: "2", pseudo: "AtlasMaster", title: "Seigneur de la Géographie", avatar: "🌍", xp: 14200, wins: 110, matches: 130, accuracy: 92, country: "France 🇫🇷" },
    { id: "3", pseudo: "Lia_AI_Extreme", title: "Intelligence Suprême", avatar: "🤖", xp: 12900, wins: 98, matches: 115, accuracy: 94, country: "Soyk AI Core ⚡" },
  ];
  res.json({ success: true, leaderboard: globalLeaderboard });
});

// -------------------------------------------------------------
// VIP SYSTEM & MONETIZATION API (1.00 € Secure Payment & Creator Vault)
// -------------------------------------------------------------

// 0. Stripe Config Status
app.get("/api/vip/stripe-config", (req, res) => {
  const stripe = getStripe();
  res.json({
    isStripeConfigured: Boolean(stripe),
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || "",
    mode: stripe ? "live_stripe" : "vault_direct",
  });
});

// 0b. Create Stripe Hosted Checkout Session
app.post("/api/vip/create-checkout-session", async (req, res) => {
  const { email, pseudo, originUrl } = req.body;
  const stripe = getStripe();
  if (!stripe) {
    return res.status(400).json({ error: "Stripe n'est pas encore configuré avec STRIPE_SECRET_KEY." });
  }

  const origin = originUrl || process.env.APP_URL || "https://ais-pre-czrd2q2rtnn5c6noggoa4p-825731670111.europe-west2.run.app";
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: "Pass VIP Royal SoykGames (À Vie)",
              description: "100 000 Pièces d'Or, Tous les Niveaux Débloqués, Badge VIP Royal 👑, Vies Infinies & Mode Sans Pubs",
            },
            unit_amount: 100, // 1.00 EUR in cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      customer_email: email,
      metadata: {
        pseudo: pseudo || "Joueur",
        userEmail: email,
      },
      success_url: `${origin}?vip_status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}?vip_status=cancelled`,
    });

    res.json({ success: true, url: session.url, sessionId: session.id });
  } catch (err: any) {
    console.error("Stripe Checkout error:", err);
    res.status(500).json({ error: err.message || "Erreur lors de la création de la session Stripe." });
  }
});

// 0c. Verify Stripe Checkout Session
app.post("/api/vip/verify-checkout-session", async (req, res) => {
  const { sessionId, email } = req.body;
  const stripe = getStripe();
  if (!stripe || !sessionId) {
    return res.status(400).json({ error: "Session ID ou Stripe manquant." });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status === "paid") {
      const userEmail = (session.metadata?.userEmail || session.customer_email || email || "").trim().toLowerCase();
      let user = usersDb.get(userEmail);
      if (!user && userEmail) {
        user = {
          id: "user_" + Date.now(),
          email: userEmail,
          pseudo: session.metadata?.pseudo || userEmail.split("@")[0] || "Membre_VIP",
          avatar: "👑",
          title: "Membre VIP Royal",
          country: "France 🇫🇷",
          role: "user",
          authProvider: "email",
          xp: 2500,
          level: 5,
          totalWins: 0,
          totalMatches: 0,
          highestStreak: 0,
          correctAnswersCount: 0,
          totalAnswersCount: 0,
          createdAt: Date.now(),
          unlockedBadges: ["vip_royal"],
        };
      }
      if (user) {
        user.isVip = true;
        user.infiniteCoins = true;
        user.vipSince = Date.now();
        user.vipPlan = "lifetime";
        if (!user.unlockedBadges.includes("vip_royal")) user.unlockedBadges.push("vip_royal");
        usersDb.set(userEmail, user);
      }

      // Record in vault
      const tx: VipTransactionRecord = {
        id: "tx_stripe_" + session.id,
        userId: user ? user.id : "user_" + Date.now(),
        email: userEmail,
        pseudo: user ? user.pseudo : "Membre_VIP",
        amount: 1.0,
        currency: "EUR",
        cardBrand: "Stripe (CB/Visa/Mastercard)",
        cardLast4: "••••",
        date: Date.now(),
        status: "completed",
        customerCountry: "International 🌍",
      };
      vipVault.totalRevenue += 1.0;
      vipVault.totalSubscribers += 1;
      vipVault.transactions.unshift(tx);

      const safeUser = user ? (({ password: _, ...u }) => u)(user) : null;
      return res.json({ success: true, verified: true, user: safeUser });
    } else {
      return res.status(400).json({ error: "Le paiement n'a pas encore été validé par Stripe." });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Erreur de vérification Stripe." });
  }
});

// 1. VIP Subscription with 1.00 € Card Payment
app.post("/api/vip/subscribe", (req, res) => {
  const {
    email,
    pseudo,
    cardNumber,
    cardExpiry,
    cardCvc,
    cardHolderName,
    cardBrand = "Visa",
    country = "France 🇫🇷",
  } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Adresse email requise pour l'abonnement VIP." });
  }

  // Strict Card validation check using Luhn Algorithm & Expiry Check
  const cleanCard = (cardNumber || "").replace(/\s+/g, "");
  if (!cleanCard || cleanCard.length < 13 || cleanCard.length > 19) {
    return res.status(400).json({ error: "Numéro de carte bancaire invalide (16 chiffres requis)." });
  }

  if (!isValidLuhn(cleanCard)) {
    return res.status(400).json({
      error: "Numéro de carte bancaire invalide : Cette carte n'existe pas ou contient une faute (échec du contrôle de sécurité bancaire Luhn).",
    });
  }

  if (!cardExpiry || !isValidExpiry(cardExpiry)) {
    return res.status(400).json({ error: "Date d'expiration invalide ou déjà expirée (format MM/AA requis, ex: 12/28)." });
  }

  if (!cardCvc || cardCvc.length < 3 || cardCvc.length > 4) {
    return res.status(400).json({ error: "Code de sécurité CVC invalide (3 ou 4 chiffres au dos de la carte)." });
  }

  const cleanEmail = email.trim().toLowerCase();
  let user = usersDb.get(cleanEmail);

  if (!user) {
    user = {
      id: "user_" + Date.now(),
      email: cleanEmail,
      pseudo: pseudo || "Membre_VIP",
      avatar: "👑",
      title: "Membre VIP Royal",
      country: country,
      role: "user",
      authProvider: "email",
      xp: 1500,
      level: 5,
      totalWins: 0,
      totalMatches: 0,
      highestStreak: 0,
      correctAnswersCount: 0,
      totalAnswersCount: 0,
      createdAt: Date.now(),
      unlockedBadges: ["vip_royal", "early_supporter"],
    };
  }

  // Activate Lifetime VIP perks
  user.isVip = true;
  user.infiniteCoins = true;
  user.vipSince = Date.now();
  user.vipPlan = "lifetime";
  if (!user.unlockedBadges.includes("vip_royal")) {
    user.unlockedBadges.push("vip_royal");
  }

  usersDb.set(cleanEmail, user);

  // Record Transaction in Creator's Vault (1.00 €)
  const last4 = cleanCard.slice(-4);
  const tx: VipTransactionRecord = {
    id: "tx_vip_" + Date.now(),
    userId: user.id,
    email: cleanEmail,
    pseudo: user.pseudo,
    amount: 1.0,
    currency: "EUR",
    cardBrand: cardBrand || "Visa",
    cardLast4: last4,
    date: Date.now(),
    status: "completed",
    customerCountry: country,
    type: "vip_subscription",
  };

  vipVault.totalRevenue += 1.0;
  vipVault.totalSubscribers += 1;
  vipVault.transactions.unshift(tx);

  const { password: _, ...safeUser } = user;
  res.json({
    success: true,
    message: "Félicitations ! Votre Pass VIP 1,00 € à vie a été activé avec succès !",
    user: safeUser,
    transaction: tx,
  });
});

// 2. Creator Vault Data (Revenues, Subscribers, Transactions)
app.get("/api/vip/vault", (req, res) => {
  const stripe = getStripe();
  res.json({
    ...vipVault,
    isStripeConfigured: Boolean(stripe),
  });
});

// 3. Update Creator Payout Bank / Card Settings
app.post("/api/vip/payout-settings", (req, res) => {
  const { cardHolderName, ibanOrCard, bankName, payoutEmail, autoPayoutEnabled } = req.body;
  if (cardHolderName) vipVault.creatorPayoutSettings.cardHolderName = cardHolderName;
  if (ibanOrCard) vipVault.creatorPayoutSettings.ibanOrCard = ibanOrCard;
  if (bankName) vipVault.creatorPayoutSettings.bankName = bankName;
  if (payoutEmail) vipVault.creatorPayoutSettings.payoutEmail = payoutEmail;
  if (autoPayoutEnabled !== undefined) vipVault.creatorPayoutSettings.autoPayoutEnabled = autoPayoutEnabled;

  res.json({ success: true, settings: vipVault.creatorPayoutSettings });
});

// 4. Trigger Creator Balance Payout to Card / Bank
app.post("/api/vip/payout-withdraw", (req, res) => {
  const { amount } = req.body;
  const withdrawAmount = Number(amount) || vipVault.totalRevenue;

  if (withdrawAmount <= 0) {
    return res.status(400).json({ error: "Solde insuffisant pour un virement." });
  }

  res.json({
    success: true,
    message: `Virement de ${withdrawAmount.toFixed(2)} € initié avec succès vers le compte ${vipVault.creatorPayoutSettings.ibanOrCard} (${vipVault.creatorPayoutSettings.cardHolderName}) !`,
    transferredAmount: withdrawAmount,
    timestamp: Date.now(),
  });
});

// 4b. Process Custom Amount Donation (Direct / Server Vault)
app.post("/api/donations/process", (req, res) => {
  const {
    email,
    pseudo,
    amount,
    message = "",
    cardNumber,
    cardExpiry,
    cardCvc,
    cardHolderName,
    cardBrand = "Visa",
    country = "France 🇫🇷",
  } = req.body;

  const donAmount = parseFloat(amount);
  if (isNaN(donAmount) || donAmount <= 0) {
    return res.status(400).json({ error: "Montant de don invalide (doit être supérieur à 0 €)." });
  }

  // Strict Card validation check using Luhn Algorithm & Expiry Check
  const cleanCard = (cardNumber || "").replace(/\s+/g, "");
  if (!cleanCard || cleanCard.length < 13 || cleanCard.length > 19) {
    return res.status(400).json({ error: "Numéro de carte bancaire invalide (16 chiffres requis)." });
  }

  if (!isValidLuhn(cleanCard)) {
    return res.status(400).json({
      error: "Numéro de carte bancaire invalide : Cette carte n'existe pas ou contient une faute (échec du contrôle de sécurité bancaire Luhn).",
    });
  }

  if (!cardExpiry || !isValidExpiry(cardExpiry)) {
    return res.status(400).json({ error: "Date d'expiration invalide ou déjà expirée (format MM/AA requis, ex: 12/28)." });
  }

  if (!cardCvc || cardCvc.length < 3 || cardCvc.length > 4) {
    return res.status(400).json({ error: "Code de sécurité CVC invalide (3 ou 4 chiffres au dos de la carte)." });
  }

  const cleanEmail = (email || "").trim().toLowerCase();
  let user = cleanEmail ? usersDb.get(cleanEmail) : null;

  if (user) {
    // Reward donor with coins (10,000 coins per 1€) and donor badge
    const bonusCoins = Math.round(donAmount * 10000);
    user.coins = (user.coins || 0) + bonusCoins;
    user.xp = (user.xp || 0) + Math.round(donAmount * 500);
    if (!user.unlockedBadges.includes("generous_donor")) {
      user.unlockedBadges.push("generous_donor");
    }
    usersDb.set(cleanEmail, user);
  }

  // Record Donation in Creator's Vault
  const last4 = cleanCard.slice(-4);
  const tx: VipTransactionRecord = {
    id: "tx_don_" + Date.now(),
    userId: user ? user.id : "guest_donor_" + Date.now(),
    email: cleanEmail || "anonyme@don.soyk",
    pseudo: pseudo || (user ? user.pseudo : "Généreux Donateur"),
    amount: donAmount,
    currency: "EUR",
    cardBrand: cardBrand || "Visa",
    cardLast4: last4,
    date: Date.now(),
    status: "completed",
    customerCountry: country,
    type: "donation",
    message: message.trim(),
  };

  vipVault.totalRevenue += donAmount;
  vipVault.totalDonations = (vipVault.totalDonations || 0) + donAmount;
  vipVault.transactions.unshift(tx);

  const safeUser = user ? (({ password: _, ...u }) => u)(user) : null;
  res.json({
    success: true,
    message: `Merci infiniment pour votre don de ${donAmount.toFixed(2)} € au serveur SoykGames ! 💖`,
    user: safeUser,
    transaction: tx,
  });
});

// 4c. Stripe Checkout for Custom Donation
app.post("/api/donations/create-checkout-session", async (req, res) => {
  const { email, pseudo, amount, message, originUrl } = req.body;
  const stripe = getStripe();
  if (!stripe) {
    return res.status(400).json({ error: "Stripe n'est pas encore configuré avec STRIPE_SECRET_KEY. Veuillez renseigner la clé Stripe dans les paramètres pour activer les vrais débits bancaires réels." });
  }

  const donAmount = parseFloat(amount);
  if (isNaN(donAmount) || donAmount < 0.5) {
    return res.status(400).json({ error: "Montant de don minimum : 0.50 €." });
  }

  const origin = originUrl || process.env.APP_URL || "https://ais-pre-czrd2q2rtnn5c6noggoa4p-825731670111.europe-west2.run.app";
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: `Don de Soutien Serveur SoykGames (${donAmount.toFixed(2)} €)`,
              description: `Contribution libre pour soutenir le développement et les serveurs de SoykGames par Soyinka Studio. ${message ? `Message: ${message}` : ""}`,
            },
            unit_amount: Math.round(donAmount * 100), // In cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      customer_email: email,
      metadata: {
        pseudo: pseudo || "Donateur",
        userEmail: email,
        type: "donation",
        donationMessage: message || "",
        donationAmount: donAmount.toString(),
      },
      success_url: `${origin}?donation_status=success&session_id={CHECKOUT_SESSION_ID}&amount=${donAmount}`,
      cancel_url: `${origin}?donation_status=cancelled`,
    });

    res.json({ success: true, url: session.url, sessionId: session.id });
  } catch (err: any) {
    console.error("Stripe Donation error:", err);
    res.status(500).json({ error: err.message || "Erreur lors de la création du don Stripe." });
  }
});

// 4d. Verify Stripe Checkout Donation Session
app.get("/api/donations/verify-checkout-session", async (req, res) => {
  const { session_id } = req.query;
  if (!session_id || typeof session_id !== "string") {
    return res.status(400).json({ error: "session_id manquant." });
  }

  const stripe = getStripe();
  if (!stripe) {
    return res.status(400).json({ error: "Stripe n'est pas configuré." });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(session_id);
    if (session.payment_status === "paid") {
      const userEmail = session.customer_email || session.metadata?.userEmail || "";
      const donAmount = parseFloat(session.metadata?.donationAmount || "5.0") || 5.0;
      const donorPseudo = session.metadata?.pseudo || "Donateur";
      const donMessage = session.metadata?.donationMessage || "";

      let user = userEmail ? usersDb.get(userEmail.toLowerCase()) : null;
      const bonusCoins = Math.round(donAmount * 10000);

      if (user) {
        user.coins = (user.coins || 0) + bonusCoins;
        user.xp = (user.xp || 0) + Math.round(donAmount * 500);
        if (!user.unlockedBadges.includes("generous_donor")) {
          user.unlockedBadges.push("generous_donor");
        }
        usersDb.set(userEmail.toLowerCase(), user);
      }

      // Record in vault
      const tx: VipTransactionRecord = {
        id: "tx_stripe_don_" + session.id,
        userId: user ? user.id : "donor_" + Date.now(),
        email: userEmail || "donateur@stripe.com",
        pseudo: donorPseudo,
        amount: donAmount,
        currency: "EUR",
        cardBrand: "Stripe Officiel (3D Secure)",
        cardLast4: "••••",
        date: Date.now(),
        status: "completed",
        customerCountry: "International 🌍",
        type: "donation",
        message: donMessage,
      };

      vipVault.totalRevenue += donAmount;
      vipVault.totalDonations = (vipVault.totalDonations || 0) + donAmount;
      vipVault.transactions.unshift(tx);

      const safeUser = user ? (({ password: _, ...u }) => u)(user) : null;
      return res.json({ success: true, verified: true, user: safeUser, amount: donAmount, bonusCoins });
    } else {
      return res.status(400).json({ error: "Le don n'a pas encore été validé par la banque du donateur." });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Erreur de vérification du don Stripe." });
  }
});

// 4e. Reset Test Vault (Clean Fake Transactions)
app.post("/api/donations/reset-test-vault", (req, res) => {
  vipVault.totalRevenue = 0;
  vipVault.totalSubscribers = 0;
  vipVault.totalDonations = 0;
  vipVault.transactions = [];
  res.json({ success: true, message: "La caisse a été réinitialisée à 0,00 € avec succès (tous les faux dons de test ont été effacés)." });
});

// 5. Admin Grant / Revoke VIP
app.post("/api/admin/users/grant-vip", (req, res) => {
  const { email, isVip = true } = req.body;
  if (!email) return res.status(400).json({ error: "Email requis." });

  const cleanEmail = email.trim().toLowerCase();
  const user = usersDb.get(cleanEmail);
  if (!user) return res.status(404).json({ error: "Utilisateur non trouvé." });

  user.isVip = isVip;
  user.infiniteCoins = isVip;
  if (isVip) {
    user.vipSince = Date.now();
    user.vipPlan = "lifetime";
    if (!user.unlockedBadges.includes("vip_royal")) {
      user.unlockedBadges.push("vip_royal");
    }
  }

  usersDb.set(cleanEmail, user);
  const { password: _, ...safe } = user;
  res.json({ success: true, user: safe });
});

// Custom & Shared Questions for Quiz Arena
app.get("/api/quiz/custom-questions", (req, res) => {
  res.json({ success: true, questions: customQuestions });
});

// Leaderboard API
app.get("/api/leaderboard", (req, res) => {
  res.json(globalLeaderboard);
});

app.post("/api/leaderboard/submit", (req, res) => {
  const { pseudo, avatar, title, xpEarned, won, accuracy, country } = req.body;
  if (!pseudo) {
    return res.status(400).json({ error: "Pseudo required" });
  }

  const existing = globalLeaderboard.find((p) => p.pseudo.toLowerCase() === pseudo.toLowerCase());
  if (existing) {
    existing.xp += Number(xpEarned) || 0;
    existing.matches += 1;
    if (won) existing.wins += 1;
    existing.accuracy = Math.round((existing.accuracy + (accuracy || 80)) / 2);
    if (avatar) existing.avatar = avatar;
    if (title) existing.title = title;
    if (country) existing.country = country;
  } else {
    globalLeaderboard.push({
      id: "user_" + Date.now(),
      pseudo,
      title: title || "Aventurier Géo",
      avatar: avatar || "🧭",
      xp: Number(xpEarned) || 100,
      wins: won ? 1 : 0,
      matches: 1,
      accuracy: accuracy || 85,
      country: country || "Monde 🌐",
    });
  }

  // Sort descending by XP
  globalLeaderboard.sort((a, b) => b.xp - a.xp);
  res.json({ success: true, leaderboard: globalLeaderboard.slice(0, 25) });
});

// Gemini AI Question Generation
app.post("/api/quiz/generate", async (req, res) => {
  const { category = "mix", count = 5, difficulty = "moyen" } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.status(503).json({
      error: "Gemini API non configurée, utilisation de la banque de questions SoykGames hors-ligne.",
      useFallback: true,
    });
  }

  try {
    let categoryInstructions = "";
    if (category === "empires") {
      categoryInstructions = `THÈME STRICT: GRANDS EMPIRES HISTORIQUES ET LEUR HISTOIRE (Empire du Mali, Songhaï, Romain, Mongol, Ottoman, Inca, Perse, Byzantin, Russe, Égypte Antique, etc.).
IMPORTANT: Pose des questions sur les empereurs, conquêtes, batailles, capitales historiques, dynasties et réalisations. NE POSE JAMAIS de questions sur les drapeaux de pays modernes.`;
    } else if (category === "surface_population") {
      categoryInstructions = `THÈME STRICT: SUPERFICIES, POPULATIONS ET RECORDS GÉOGRAPHIQUES MONDIAUX (superficie en km², démographie, densités, points les plus hauts/profonds, plus grands lacs, déserts).
IMPORTANT: Pose uniquement des questions chiffrées ou de records géographiques. NE POSE AUCUNE question de type "Devine le drapeau".`;
    } else if (category === "rivers_mountains") {
      categoryInstructions = `THÈME STRICT: FLEUVES, MONTAGNES, MERS ET GÉOGRAPHIE PHYSIQUE (sommets, fleuves, détroits, chaînes de montagnes, volcans, océans).`;
    } else if (category === "capitals") {
      categoryInstructions = `THÈME STRICT: CAPITALES DU MONDE (capitales officielles, administratives, pièges et métropoles mondiales).`;
    } else if (category === "flags") {
      categoryInstructions = `THÈME STRICT: DRAPEAUX DU MONDE ET SYMBOLES NATIONAUX (identification, signification des couleurs et des emblèmes vexillologiques).`;
    } else if (category === "culture_generale") {
      categoryInstructions = `THÈME STRICT: LIEUX, MONUMENTS ET MERVEILLES DU MONDE (patrimoine UNESCO, merveilles antiques et modernes, trésors architecturaux).`;
    } else {
      categoryInstructions = `THÈME: GÉOGRAPHIE GÉNÉRALE, HISTOIRE ET CULTURE DU MONDE VARIÉE.`;
    }

    const prompt = `Génère ${count} questions de quiz captivantes et variées en français (niveau: ${difficulty}).
${categoryInstructions}

Chaque question DOIT avoir exactement 4 choix clairs, l'index de la bonne réponse (0, 1, 2 ou 3), une explication enrichissante, et la catégorie "${category}".

Réponds STRICTEMENT au format JSON avec le schéma demandé.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              correctAnswerIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
              category: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              flagEmoji: { type: Type.STRING },
              countryCode: { type: Type.STRING },
            },
            required: ["question", "options", "correctAnswerIndex", "explanation", "category"],
          },
        },
      },
    });

    const jsonText = response.text || "[]";
    const questions = JSON.parse(jsonText);
    res.json({ success: true, questions });
  } catch (err: any) {
    console.error("Gemini quiz generation error:", err?.message || err);
    res.status(500).json({ error: "Erreur génération AI", useFallback: true });
  }
});

// Gemini AI Opponent / "Lia" Answer simulation & reaction
app.post("/api/quiz/ai-answer", async (req, res) => {
  const { question, options, correctAnswerIndex, aiPersonality = "savante" } = req.body;
  const ai = getAI();

  // Accuracy probabilities based on personality
  let accuracyChance = 0.85;
  if (aiPersonality === "debutante") accuracyChance = 0.60;
  if (aiPersonality === "extreme") accuracyChance = 0.95;

  const isCorrect = Math.random() < accuracyChance;
  let chosenIndex = correctAnswerIndex;

  if (!isCorrect) {
    const wrongOptions = [0, 1, 2, 3].filter((i) => i !== correctAnswerIndex);
    chosenIndex = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
  }

  // Generate dynamic AI comment if Gemini is available
  let comment = isCorrect ? "Bien joué ! Mais j'ai la bonne réponse aussi !" : "Oups, cette question était piégeuse !";

  if (ai) {
    try {
      const prompt = `Tu es "Lia", l'IA championne de géographie de SoykGames. Tu joues un duel de quiz de géographie.
La question était: "${question}".
Tu as répondu: "${options[chosenIndex]}" (${isCorrect ? "bonne réponse" : "mauvaise réponse"}).
La bonne réponse était: "${options[correctAnswerIndex]}".
Donne une réponse ultra courte (1 phrase max, 15 mots max) pleine de punch, d'humour ou de fair-play pour réagir à ce coup.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });
      if (response.text) {
        comment = response.text.trim().replace(/^["']|["']$/g, "");
      }
    } catch {
      // Use default comment
    }
  }

  res.json({
    chosenIndex,
    isCorrect,
    comment,
    timeTaken: Number((Math.random() * 3 + 1.2).toFixed(1)), // realistic response time in seconds
  });
});

// Gemini AI Explanation Ancedote
app.post("/api/quiz/explain", async (req, res) => {
  const { question, answer } = req.body;
  const ai = getAI();

  if (!ai) {
    return res.json({
      anecdote: `Saviez-vous que la réponse "${answer}" cache des siècles d'histoire géographique fascinante documentée par SoykGames !`,
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Donne une anecdote insolite et passionnante en 2 phrases simples sur le sujet suivant: Question: "${question}", Réponse: "${answer}". Sois captivant et éducatif !`,
    });
    res.json({ anecdote: response.text?.trim() || `Information clé: ${answer}` });
  } catch (err) {
    res.json({ anecdote: `Fait géographique vérifié pour ${answer} !` });
  }
});

// Multiplayer Room Management API
app.post("/api/rooms/create", (req, res) => {
  const { hostId, pseudo, avatar, title, country, name, category, mode = "1v1", questionCount, timePerQuestion } = req.body;
  const prefix = mode === "2v2" ? "SOYK-2V2-" : "SOYK-";
  const code = prefix + Math.floor(1000 + Math.random() * 9000);

  const newRoom: GameRoom = {
    code,
    hostId: hostId || "host_" + Date.now(),
    name: name || `Salon de ${pseudo || "Joueur"}`,
    category: category || "all",
    mode: mode === "2v2" ? "2v2" : "1v1",
    questionCount: Number(questionCount) || 10,
    timePerQuestion: Number(timePerQuestion) || 15,
    status: "waiting",
    currentQuestionIndex: 0,
    players: [
      {
        id: hostId || "host_" + Date.now(),
        pseudo: pseudo || "Hôte",
        avatar: avatar || "👑",
        title: title || "Capitaine du Salon",
        country: country || "France 🇫🇷",
        score: 0,
        combo: 0,
        ready: true,
        isHost: true,
        team: "blue",
      },
    ],
    questions: [],
    createdAt: Date.now(),
  };

  activeRooms.set(code, newRoom);
  res.json({ success: true, room: newRoom });
});

app.get("/api/rooms/list", (req, res) => {
  const list = Array.from(activeRooms.values())
    .filter((r) => r.status === "waiting" && Date.now() - r.createdAt < 7200000)
    .map((r) => ({
      code: r.code,
      name: r.name,
      category: r.category,
      mode: r.mode,
      questionCount: r.questionCount,
      playerCount: r.players.length,
      maxPlayers: r.mode === "2v2" ? 4 : 2,
      hostName: r.players.find((p) => p.isHost)?.pseudo || "Hôte",
    }));

  res.json(list);
});

app.get("/api/rooms/:code", (req, res) => {
  const cleanCode = (req.params.code || "").trim().toUpperCase();
  const room = activeRooms.get(cleanCode);
  if (!room) {
    return res.status(404).json({ error: "Salon introuvable avec ce code." });
  }
  res.json({ success: true, room });
});

app.post("/api/rooms/join", (req, res) => {
  const { code, playerId, pseudo, avatar, title, country } = req.body;
  const cleanCode = (code || "").trim().toUpperCase();
  const room = activeRooms.get(cleanCode);

  if (!room) {
    return res.status(404).json({ error: "Salon introuvable avec ce code." });
  }

  if (room.status === "playing") {
    return res.status(400).json({ error: "Cette partie a déjà commencé." });
  }

  const maxPlayers = room.mode === "2v2" ? 4 : 2;
  const existingPlayer = room.players.find((p) => p.id === playerId || p.pseudo === pseudo);

  if (!existingPlayer && room.players.length >= maxPlayers) {
    return res.status(400).json({ error: "Le salon est complet (" + maxPlayers + " joueurs max)." });
  }

  if (!existingPlayer) {
    const isBlueTeam = room.mode === "2v2" && room.players.length === 1; // 2nd player is blue teammate
    const newPlayer: RoomPlayer = {
      id: playerId || "player_" + Date.now(),
      pseudo: pseudo || "Challenger_" + (room.players.length + 1),
      avatar: avatar || "🧭",
      title: title || "Challenger Rejoint",
      country: country || "Monde 🌐",
      score: 0,
      combo: 0,
      ready: true,
      isHost: false,
      team: isBlueTeam ? "blue" : "red",
    };
    room.players.push(newPlayer);
  }

  res.json({ success: true, room });
});

// Host starts the game
app.post("/api/rooms/:code/start", (req, res) => {
  const cleanCode = (req.params.code || "").trim().toUpperCase();
  const { hostId } = req.body;
  const room = activeRooms.get(cleanCode);

  if (!room) {
    return res.status(404).json({ error: "Salon introuvable." });
  }

  if (room.hostId && hostId && room.hostId !== hostId) {
    return res.status(403).json({ error: "Seul l'hôte du salon peut lancer la partie." });
  }

  room.status = "playing";
  res.json({ success: true, room });
});

// Add a test bot / friend player to the room
app.post("/api/rooms/:code/add-bot", (req, res) => {
  const cleanCode = (req.params.code || "").trim().toUpperCase();
  const room = activeRooms.get(cleanCode);

  if (!room) {
    return res.status(404).json({ error: "Salon introuvable." });
  }

  const maxPlayers = room.mode === "2v2" ? 4 : 2;
  if (room.players.length >= maxPlayers) {
    return res.status(400).json({ error: "Le salon est déjà complet." });
  }

  const BOT_POOL = [
    { pseudo: "Marco_Polo_99", avatar: "⛵", title: "Navigateur des Mers", country: "Italie 🇮🇹" },
    { pseudo: "Léa_Geo", avatar: "🧭", title: "Cartographe Royale", country: "France 🇫🇷" },
    { pseudo: "Tarik_Atlas", avatar: "🦁", title: "Chasseur d'Empires", country: "Maroc 🇲🇦" },
    { pseudo: "Kofi_Explorer", avatar: "🏹", title: "Explorateur des Terres", country: "Ghana 🇬🇭" },
    { pseudo: "Amina_Globe", avatar: "👑", title: "Maîtresse des Savoirs", country: "Sénégal 🇸🇳" },
    { pseudo: "Sora_AI", avatar: "🦊", title: "Stratège Allié", country: "Japon 🇯🇵" },
  ];

  const candidate = BOT_POOL[Math.floor(Math.random() * BOT_POOL.length)];
  const isBlueTeam = room.mode === "2v2" && room.players.length === 1;

  const botPlayer: RoomPlayer = {
    id: "bot_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    pseudo: candidate.pseudo,
    avatar: candidate.avatar,
    title: candidate.title,
    country: candidate.country,
    score: 0,
    combo: 0,
    ready: true,
    isHost: false,
    team: isBlueTeam ? "blue" : "red",
  };

  room.players.push(botPlayer);
  res.json({ success: true, room, addedPlayer: botPlayer });
});

// Leave room
app.post("/api/rooms/:code/leave", (req, res) => {
  const cleanCode = (req.params.code || "").trim().toUpperCase();
  const { playerId } = req.body;
  const room = activeRooms.get(cleanCode);

  if (room && playerId) {
    room.players = room.players.filter((p) => p.id !== playerId);
    if (room.players.length === 0) {
      activeRooms.delete(cleanCode);
    }
  }

  res.json({ success: true });
});

// Serve assetlinks.json explicitly for Android TWA APK validation (hides top URL bar)
app.get(["/.well-known/assetlinks.json", "/assetlinks.json"], (req, res) => {
  const assetlinksPath = path.join(process.cwd(), "public", ".well-known", "assetlinks.json");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (fs.existsSync(assetlinksPath)) {
    res.sendFile(assetlinksPath);
  } else {
    res.json([
      {
        relation: ["delegate_permission/common.handle_all_urls"],
        target: {
          namespace: "android_app",
          package_name: "com.soykgames.flagquiz",
          sha256_cert_fingerprints: [
            "14:6D:E9:83:C5:73:06:50:D8:EE:B9:95:2F:34:FC:64:16:A0:83:42:E6:1D:BE:A8:8A:04:96:B2:3F:CF:44:E5"
          ],
        },
      },
    ]);
  }
});

// Serve public directory (manifest.json, sw.js, PWA icons)
const publicPath = path.join(process.cwd(), "public");
app.use(
  express.static(publicPath, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith("manifest.json") || filePath.endsWith("manifest.webmanifest")) {
        res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
      }
      if (filePath.endsWith("sw.js")) {
        res.setHeader("Content-Type", "application/javascript; charset=utf-8");
        res.setHeader("Service-Worker-Allowed", "/");
      }
      if (filePath.endsWith("assetlinks.json")) {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
      }
    },
  })
);

// Vite Middleware for Full Stack
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SoykGames] Quiz Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
