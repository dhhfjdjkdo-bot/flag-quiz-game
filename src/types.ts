export type QuestionCategory =
  | "all"
  | "flags"
  | "culture_generale"
  | "capitals"
  | "empires"
  | "surface_population"
  | "rivers_mountains"
  | "discoveries"
  | "history"
  | "vip_imperial";

export type Difficulty = "facile" | "moyen" | "expert";

export type GameMode =
  | "solo_ai"
  | "multiplayer_online"
  | "team_2v2"
  | "practice"
  | "vip_imperial"
  | "vip_zen_notime"
  | "vip_boss_legend";

export type AIPersonality = "debutante" | "savante" | "extreme" | "legendaire";

export interface BotCharacter {
  id: AIPersonality;
  name: string;
  avatar: string;
  role: string;
  description: string;
  accuracy: number; // e.g. 0.60, 0.82, 0.94, 0.98
  speedRange: [number, number]; // [minSec, maxSec]
  accentColor: string;
  badge: string;
  quote: string;
  taunts: string[];
  praises: string[];
  mistakeReactions: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  category: QuestionCategory;
  difficulty?: Difficulty;
  flagEmoji?: string;
  countryCode?: string; // 2-letter ISO (e.g., 'fr', 'jp', 'eg') for flagcdn.com
  flagImage?: string;
  mapImage?: string;
  historicalYear?: string;
  hint?: string;
  anecdote?: string;
  googleVerified?: boolean;
  googleSource?: string;
  mediaType?: "flag" | "monument" | "map" | "general" | "empire_flag" | "history_art" | "explorer_art" | "satellite_nature";
  capitalQuestionMode?: "capital_of_country" | "country_of_capital";
}

export interface UserAccount {
  id: string;
  pseudo: string;
  avatar: string;
  title: string;
  country: string;
  countryCode?: string;
  language?: string;
  soundEnabled?: boolean;
  musicEnabled?: boolean;
  musicVolume?: number;
  email?: string;
  authProvider?: "email" | "google" | "facebook" | "guest";
  role?: "user" | "admin" | "moderator";
  isAdmin?: boolean;
  isBanned?: boolean;
  banReason?: string;
  isVip?: boolean;
  hasVipPass?: boolean;
  vipLifetimePass?: boolean;
  vipSince?: number;
  infiniteCoins?: boolean;
  vipPlan?: "lifetime" | "monthly";
  xp: number;
  level: number;
  coins?: number;
  stars?: number;
  categoryLevels?: Record<string, number>;
  categoryGrades?: Record<string, number>;
  unlockedLevels?: string[];
  levelProgress?: Record<string, { current: number; total: number; completed: boolean }>;
  totalWins: number;
  totalMatches: number;
  highestStreak: number;
  correctAnswersCount: number;
  totalAnswersCount: number;
  createdAt: number;
  unlockedBadges: string[];
  passportStamps?: Record<string, { level: number; date: string; stars: number }>;
  higherLowerBestStreak?: number;
  dailyQuestsProgress?: Record<string, number>;
  claimedDailyQuests?: Record<string, boolean>;
}

export interface AdminStats {
  totalUsers: number;
  totalMatchesPlayed: number;
  activeRoomsCount: number;
  totalQuestionsCount: number;
  averageAccuracy: number;
  geminiAiActive: boolean;
  maintenanceMode: boolean;
  announcement: string;
}

export interface AdminUserRecord {
  id: string;
  email?: string;
  pseudo: string;
  avatar: string;
  title: string;
  country: string;
  role: "user" | "admin" | "moderator";
  xp: number;
  level?: number;
  totalWins: number;
  totalMatches: number;
  highestStreak?: number;
  correctAnswersCount?: number;
  totalAnswersCount?: number;
  authProvider: string;
  createdAt: number;
  isBanned?: boolean;
  isVip?: boolean;
}

export interface PlayerScoreState {
  id: string;
  pseudo: string;
  avatar: string;
  title?: string;
  score: number;
  combo: number;
  highestCombo: number;
  isAi?: boolean;
  aiPersonality?: AIPersonality;
  selectedOptionIndex?: number | null;
  isAnswerCorrect?: boolean | null;
  responseTime?: number;
  lastReaction?: string;
  moodEmoji?: string;
  country?: string;
  team?: "blue" | "red";
}

export interface TeamPlayerInfo {
  id: string;
  pseudo: string;
  avatar: string;
  title: string;
  country: string;
  score: number;
  combo: number;
  highestCombo: number;
  team: "blue" | "red";
  isUser?: boolean;
  isAi?: boolean;
  lastAnswerCorrect?: boolean | null;
}

export interface Team2v2MatchState {
  teamBlue: {
    name: string;
    players: [TeamPlayerInfo, TeamPlayerInfo];
    totalScore: number;
  };
  teamRed: {
    name: string;
    players: [TeamPlayerInfo, TeamPlayerInfo];
    totalScore: number;
  };
}

export interface JokersState {
  fiftyFifty: number;
  timeBonus: number;
  hint: number;
}

export type SpeedMode = "flash" | "fast" | "manual";

export interface GameSettings {
  mode: GameMode;
  category: QuestionCategory;
  questionCount: number; // 5, 10, 15, 20, 25, 30
  timePerQuestion: number; // 10, 15, 20, 30
  difficulty: Difficulty;
  aiPersonality: AIPersonality;
  level?: number; // Infinite progressive levels: Level 1 -> Level 2 -> Level 3 ...
  speedMode?: SpeedMode; // "flash" (0.35s instant auto-next), "fast" (0.8s), "manual"
  roomCode?: string;
  isOfflineMode?: boolean;
}

export interface LeaderboardEntry {
  id: string;
  pseudo: string;
  title: string;
  avatar: string;
  xp: number;
  wins: number;
  matches: number;
  accuracy: number;
  country: string;
  isSoykStaff?: boolean;
}

export interface HistoricalEmpire {
  name: string;
  period: string;
  capital: string;
  peakTerritory: string;
  keyEmperor: string;
  funFact: string;
  badgeEmoji: string;
  continent?: "Afrique" | "Asie" | "Europe" | "Amériques" | "Moyen-Orient" | "Océanie";
  historicalFlagImage?: string;
  historicalMapImage?: string;
}

export interface VipTransaction {
  id: string;
  userId: string;
  email: string;
  pseudo: string;
  amount: number; // e.g. 1.00, 5.00, 20.00
  currency: string; // "EUR"
  cardBrand: string; // "Visa", "Mastercard", "Amex"
  cardLast4: string;
  date: number;
  status: "completed" | "refunded";
  customerCountry: string;
  type?: "vip_subscription" | "donation";
  message?: string;
}

export interface VipVaultData {
  totalRevenue: number;
  totalSubscribers: number;
  totalDonations?: number;
  transactions: VipTransaction[];
  creatorPayoutSettings: {
    cardHolderName: string;
    ibanOrCard: string;
    bankName: string;
    payoutEmail: string;
    autoPayoutEnabled: boolean;
  };
}
