import { UserAccount } from "../types";

const STORAGE_KEY = "soykgames_quiz_user_profile";

export const AVAILABLE_AVATARS = [
  "🧭", "👑", "🌍", "⛵", "🏔️", "🦁", "🏹", "🦅", "⚔️", "🌙", "🌴", "⚡", "🚀", "🪐", "💎", "🔥"
];

export const AVAILABLE_TITLES = [
  "Aventurier Débutant",
  "Explorateur des Continents",
  "Cartographe Curieux",
  "Navigateur des Mers",
  "Chasseur d'Empires",
  "Seigneur de la Géographie",
  "Maître des Savoirs SoykGames",
  "Grand Sage du Monde",
];

export function getInitialUser(): UserAccount {
  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.country === "Bénin 🇧🇯" || !parsed.country) {
          parsed.country = "France 🇫🇷";
        }
        if (parsed.coins === undefined) parsed.coins = 750;
        if (parsed.stars === undefined) parsed.stars = 145;
        if (!Array.isArray(parsed.unlockedLevels)) {
          parsed.unlockedLevels = ["level_flags_1", "level_capitals_1", "level_maps_1"];
        }
        if (!parsed.categoryLevels) {
          parsed.categoryLevels = {
            flags: 1,
            capitals: 1,
            discoveries: 1,
            history: 1,
            rivers_mountains: 1,
            culture_generale: 1,
            empires: 1,
            surface_population: 1,
          };
        }
        if (!parsed.categoryGrades) {
          parsed.categoryGrades = {
            flags: 1,
            capitals: 1,
            discoveries: 1,
            history: 1,
            rivers_mountains: 1,
            culture_generale: 1,
            empires: 1,
            surface_population: 1,
          };
        }
        if (!parsed.levelProgress) {
          parsed.levelProgress = {
            level_flags_1: { current: 1, total: 40, completed: false },
            level_capitals_1: { current: 1, total: 40, completed: false },
            level_discoveries_1: { current: 1, total: 24, completed: false },
            level_history_1: { current: 1, total: 24, completed: false },
            level_maps_1: { current: 1, total: 20, completed: false },
          };
        }
        // Strict Admin Role Enforcement: Only founder and official admin emails can have admin role
        if (parsed.email !== "dhhfjdjkdo@gmail.com" && parsed.email !== "admin@soykgames.com") {
          parsed.role = "user";
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        return parsed;
      }
    } catch {}
  }

  const defaultUser: UserAccount = {
    id: "user_" + Math.random().toString(36).substring(2, 9),
    pseudo: "Aventurier" + Math.floor(100 + Math.random() * 900),
    avatar: "🧭",
    title: "Explorateur des Continents",
    country: "France 🇫🇷",
    xp: 250,
    level: 1,
    coins: 750,
    stars: 145,
    unlockedLevels: ["level_flags_1", "level_capitals_1", "level_discoveries_1", "level_history_1", "level_maps_1"],
    categoryLevels: {
      flags: 1,
      capitals: 1,
      discoveries: 1,
      history: 1,
      rivers_mountains: 1,
      culture_generale: 1,
      empires: 1,
      surface_population: 1,
    },
    categoryGrades: {
      flags: 1,
      capitals: 1,
      discoveries: 1,
      history: 1,
      rivers_mountains: 1,
      culture_generale: 1,
      empires: 1,
      surface_population: 1,
    },
    levelProgress: {
      level_flags_1: { current: 1, total: 40, completed: false },
      level_capitals_1: { current: 1, total: 40, completed: false },
      level_discoveries_1: { current: 1, total: 24, completed: false },
      level_history_1: { current: 1, total: 24, completed: false },
      level_maps_1: { current: 1, total: 20, completed: false },
    },
    totalWins: 0,
    totalMatches: 0,
    highestStreak: 0,
    correctAnswersCount: 0,
    totalAnswersCount: 0,
    createdAt: Date.now(),
    unlockedBadges: ["Pionnier SoykGames"],
  };

  saveUser(defaultUser);
  return defaultUser;
}

export function saveUser(user: UserAccount): void {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      // Try background sync with server
      if (user.email) {
        fetch("/api/auth/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(user),
        }).catch(() => {});
      }
    } catch {}
  }
}

export function logoutUserSession(): UserAccount {
  const guestUser: UserAccount = {
    id: "guest_" + Math.random().toString(36).substring(2, 9),
    pseudo: "Invité_" + Math.floor(100 + Math.random() * 900),
    avatar: "🧭",
    title: "Explorateur des Continents",
    country: "France 🇫🇷",
    xp: 150,
    level: 1,
    coins: 500,
    stars: 100,
    unlockedLevels: ["level_flags_1", "level_capitals_1", "level_maps_1"],
    levelProgress: {
      level_flags_1: { current: 10, total: 24, completed: false },
      level_capitals_1: { current: 24, total: 24, completed: true },
    },
    totalWins: 0,
    totalMatches: 0,
    highestStreak: 0,
    correctAnswersCount: 0,
    totalAnswersCount: 0,
    createdAt: Date.now(),
    unlockedBadges: ["Pionnier SoykGames"],
    role: "user",
    authProvider: "guest",
  };
  saveUser(guestUser);
  return guestUser;
}

export function calculateLevel(xp: number): { level: number; currentXp: number; nextLevelXp: number; progress: number } {
  // 500 XP per level with gentle scaling
  const level = Math.floor(xp / 500) + 1;
  const currentXp = xp % 500;
  const nextLevelXp = 500;
  const progress = Math.min(100, Math.round((currentXp / nextLevelXp) * 100));
  return { level, currentXp, nextLevelXp, progress };
}

export function addMatchResult(
  currentUser: UserAccount,
  score: number,
  correctCount: number,
  totalQuestions: number,
  won: boolean,
  highestCombo: number
): { updatedUser: UserAccount; xpGained: number; leveledUp: boolean } {
  const baseXP = correctCount * 50;
  const winBonus = won ? 150 : 30;
  const comboBonus = highestCombo * 20;
  const xpGained = baseXP + winBonus + comboBonus;

  const oldLevel = currentUser.level;
  const newXp = currentUser.xp + xpGained;
  const { level: newLevel } = calculateLevel(newXp);
  const leveledUp = newLevel > oldLevel;

  const updatedBadges = [...currentUser.unlockedBadges];
  if (won && !updatedBadges.includes("Premier Triomphe")) {
    updatedBadges.push("Premier Triomphe");
  }
  if (highestCombo >= 5 && !updatedBadges.includes("Combo Master (x5)")) {
    updatedBadges.push("Combo Master (x5)");
  }
  if (newLevel >= 5 && !updatedBadges.includes("Érudit Mondial (Niv 5)")) {
    updatedBadges.push("Érudit Mondial (Niv 5)");
  }
  if (currentUser.totalWins + (won ? 1 : 0) >= 10 && !updatedBadges.includes("Conquérant des Quiz (10 victoires)")) {
    updatedBadges.push("Conquérant des Quiz (10 victoires)");
  }

  // Update appropriate title as level grows
  let title = currentUser.title;
  if (newLevel >= 2 && title === "Aventurier Débutant") title = "Explorateur des Continents";
  if (newLevel >= 4) title = "Cartographe Curieux";
  if (newLevel >= 7) title = "Navigateur des Mers";
  if (newLevel >= 10) title = "Chasseur d'Empires";
  if (newLevel >= 15) title = "Seigneur de la Géographie";

  const coinsEarned = correctCount * 10 + (won ? 50 : 15);
  const starsEarned = won ? 3 : 1;

  const updatedUser: UserAccount = {
    ...currentUser,
    xp: newXp,
    level: newLevel,
    title,
    coins: (currentUser.coins || 0) + coinsEarned,
    stars: (currentUser.stars || 0) + starsEarned,
    totalWins: currentUser.totalWins + (won ? 1 : 0),
    totalMatches: currentUser.totalMatches + 1,
    highestStreak: Math.max(currentUser.highestStreak, highestCombo),
    correctAnswersCount: currentUser.correctAnswersCount + correctCount,
    totalAnswersCount: currentUser.totalAnswersCount + totalQuestions,
    unlockedBadges: updatedBadges,
  };

  saveUser(updatedUser);
  return { updatedUser, xpGained, leveledUp };
}

/**
 * Returns the reliable public app URL that can be opened by anyone (including external players, friends, brother)
 * without requiring a Google AI Studio login or causing 404/Page Not Found errors.
 */
export function getPublicAppUrl(extraPathOrQuery = ""): string {
  const PRODUCTION_PUBLIC_URL = "https://ais-pre-czrd2q2rtnn5c6noggoa4p-825731670111.europe-west2.run.app";
  if (typeof window === "undefined") {
    return `${PRODUCTION_PUBLIC_URL}${extraPathOrQuery}`;
  }
  try {
    let origin = window.location.origin;
    if (origin.includes("localhost") || origin.includes("127.0.0.1") || origin.startsWith("null") || !origin.includes("run.app")) {
      return `${PRODUCTION_PUBLIC_URL}${extraPathOrQuery}`;
    }
    if (origin.includes("ais-dev-")) {
      origin = origin.replace("ais-dev-", "ais-pre-");
    }
    return `${origin}${extraPathOrQuery}`;
  } catch {
    return `${PRODUCTION_PUBLIC_URL}${extraPathOrQuery}`;
  }
}
