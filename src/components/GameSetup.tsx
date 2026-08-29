import React, { useState } from "react";
import { GameSettings, QuestionCategory, AIPersonality, Difficulty, GameMode, UserAccount } from "../types";
import { sounds } from "../utils/sound";
import { saveUser } from "../utils/storage";
import { useTranslation } from "../utils/i18n";
import { getDailyStreak, getTodayDateString, getStreakRewardDetails } from "../utils/streak";
import { getOfflineFlagDataUri } from "../utils/offlineImageGenerator";
import {
  Trophy,
  Play,
  RotateCcw,
  Sparkles,
  Award,
  Crown,
  Lock,
  CheckCircle2,
  Users,
  Swords,
  ChevronRight,
  Shield,
  HelpCircle,
  Volume2,
  VolumeX,
  Share2,
  BookOpen,
  Wifi,
  WifiOff,
  Coins,
  Star,
  Settings,
  X,
  Compass,
  Scroll,
  Flame,
  Gift,
  MapPin,
  Globe,
  Heart,
} from "lucide-react";

interface GameSetupProps {
  user: UserAccount;
  isOffline: boolean;
  onToggleOffline: () => void;
  onOpenLeaderboard?: () => void;
  onOpenDailyStreak?: () => void;
  onOpenFlagWordle?: () => void;
  onOpenSprint60s?: () => void;
  onOpenHigherLower?: () => void;
  onOpenShare?: () => void;
  onOpenEmpiresGuide?: () => void;
  onOpenSpinWheel?: () => void;
  onOpenCoinShop?: () => void;
  onOpenVip?: () => void;
  onOpenDonation?: () => void;
  onUserUpdate?: (updatedUser: UserAccount) => void;
  onStartGame: (settings: GameSettings) => void;
  onOpenOnlineLobby: (settings: GameSettings) => void;
}

interface LevelItem {
  id: string;
  name: string;
  category: QuestionCategory;
  subtitle: string;
  icon: string;
  iconBg: string;
  imageThumbnail?: string;
  countryFlag?: string;
  currentCount: number;
  totalCount: number;
  completed: boolean;
  unlockCost: number;
  mode?: GameMode;
  isVipOnly?: boolean;
}

const DEFAULT_LEVELS: LevelItem[] = [
  {
    id: "level_higher_lower",
    name: "PLUS GRAND OU PLUS PETIT ?",
    category: "surface_population",
    subtitle: "Bataille 1v1 en direct : comparez superficie & population !",
    icon: "⚖️",
    iconBg: "from-amber-500 to-orange-600",
    imageThumbnail: "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=200&q=80",
    currentCount: 1,
    totalCount: 30,
    completed: false,
    unlockCost: 0,
  },
  {
    id: "level_flags_1",
    name: "DRAPEAUX DES PAYS",
    category: "flags",
    subtitle: "Drapeaux officiels (198 pays ÷ 5 = 40 niveaux uniques)",
    icon: "🏁",
    iconBg: "from-blue-600 to-cyan-500",
    countryFlag: "fr",
    currentCount: 1,
    totalCount: 40,
    completed: false,
    unlockCost: 0,
  },
  {
    id: "level_capitals_1",
    name: "CAPITALES DU MONDE",
    category: "capitals",
    subtitle: "Grandes métropoles, capitales & pièges (40 niveaux)",
    icon: "🏛️",
    iconBg: "from-indigo-600 to-blue-500",
    imageThumbnail: "https://images.unsplash.com/photo-1548234351-403487c53018?auto=format&fit=crop&w=200&q=80",
    currentCount: 1,
    totalCount: 40,
    completed: false,
    unlockCost: 0,
  },
  {
    id: "level_discoveries_1",
    name: "DÉCOUVERTES & EXPLORATEURS",
    category: "discoveries",
    subtitle: "Colomb, Magellan, Vasco de Gama, Pôles & Espace",
    icon: "🧭",
    iconBg: "from-sky-500 to-blue-700",
    imageThumbnail: "https://images.unsplash.com/photo-1524850011238-e3d235c7d4c9?auto=format&fit=crop&w=200&q=80",
    currentCount: 12,
    totalCount: 24,
    completed: false,
    unlockCost: 0,
  },
  {
    id: "level_history_1",
    name: "HISTOIRE DU MONDE",
    category: "history",
    subtitle: "Antiquité, Révolutions, Traités & Guerres",
    icon: "📜",
    iconBg: "from-cyan-600 to-teal-800",
    imageThumbnail: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=200&q=80",
    currentCount: 10,
    totalCount: 24,
    completed: false,
    unlockCost: 0,
  },
  {
    id: "level_maps_1",
    name: "CARTES & GÉOGRAPHIE",
    category: "rivers_mountains",
    subtitle: "Continents, fleuves, mers & reliefs",
    icon: "🗺️",
    iconBg: "from-blue-500 to-indigo-700",
    imageThumbnail: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=200&q=80",
    currentCount: 8,
    totalCount: 20,
    completed: false,
    unlockCost: 0,
  },
  {
    id: "level_paint_1",
    name: "PEINDRE LE DRAPEAU",
    category: "flags",
    subtitle: "Couleurs, bandes & emblèmes rares",
    icon: "🎨",
    iconBg: "from-sky-400 to-blue-600",
    countryFlag: "br",
    currentCount: 5,
    totalCount: 20,
    completed: false,
    unlockCost: 200,
  },
  {
    id: "level_places_1",
    name: "LIEUX & MONUMENTS",
    category: "culture_generale",
    subtitle: "Khéops, Tour Eiffel, Muraille, Taj Mahal...",
    icon: "🗽",
    iconBg: "from-indigo-500 to-sky-600",
    imageThumbnail: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=200&q=80",
    currentCount: 0,
    totalCount: 20,
    completed: false,
    unlockCost: 300,
  },
  {
    id: "level_empires_1",
    name: "GRANDS EMPIRES",
    category: "empires",
    subtitle: "Empire du Mali, Romain, Mongol, Perse...",
    icon: "👑",
    iconBg: "from-blue-700 to-indigo-900",
    imageThumbnail: "https://images.unsplash.com/photo-1579606032834-deaff9700c5b?auto=format&fit=crop&w=200&q=80",
    currentCount: 0,
    totalCount: 20,
    completed: false,
    unlockCost: 400,
  },
  {
    id: "level_surface_1",
    name: "SUPERFICIES & RECORDS",
    category: "surface_population",
    subtitle: "Surfaces en km², démographie & extrêmes",
    icon: "📐",
    iconBg: "from-cyan-500 to-blue-600",
    countryFlag: "ru",
    currentCount: 0,
    totalCount: 20,
    completed: false,
    unlockCost: 500,
  },
  {
    id: "level_duel_ai",
    name: "DUEL 1V1 VS BOT IA",
    category: "all",
    subtitle: "Affrontez le champion IA de SoykGames",
    icon: "⚔️",
    iconBg: "from-blue-600 to-cyan-600",
    imageThumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80",
    currentCount: 0,
    totalCount: 15,
    completed: false,
    unlockCost: 0,
    mode: "solo_ai",
  },
  {
    id: "level_duel_2v2",
    name: "BATAILLE 2V2 ÉQUIPES",
    category: "all",
    subtitle: "Matchmaking en équipe 2v2 en direct",
    icon: "🛡️",
    iconBg: "from-sky-600 to-indigo-800",
    imageThumbnail: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=200&q=80",
    currentCount: 0,
    totalCount: 15,
    completed: false,
    unlockCost: 0,
    mode: "team_2v2",
  },
  {
    id: "level_vip_imperial",
    name: "MODE IMPÉRIAL SUPRÊME",
    category: "empires",
    subtitle: "Questions d'élite sur tous les grands empires (VIP 1€)",
    icon: "👑",
    iconBg: "from-cyan-500 via-blue-600 to-indigo-700",
    imageThumbnail: "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=200&q=80",
    currentCount: 0,
    totalCount: 30,
    completed: false,
    unlockCost: 0,
    mode: "vip_imperial",
    isVipOnly: true,
  },
  {
    id: "level_vip_zen",
    name: "MODE ZEN SANS CHRONO",
    category: "all",
    subtitle: "Explorez et jouez sans stress de temps (VIP 1€)",
    icon: "🧘",
    iconBg: "from-teal-600 to-blue-600",
    currentCount: 0,
    totalCount: 25,
    completed: false,
    unlockCost: 0,
    mode: "vip_zen_notime",
    isVipOnly: true,
  },
  {
    id: "level_vip_boss",
    name: "DUEL BOSS LÉGENDAIRE",
    category: "all",
    subtitle: "Défiez le Grand Maître IA en difficulté MAX (VIP 1€)",
    icon: "⚡",
    iconBg: "from-indigo-600 to-cyan-500",
    currentCount: 0,
    totalCount: 20,
    completed: false,
    unlockCost: 0,
    mode: "vip_boss_legend",
    isVipOnly: true,
  },
];

export const GameSetup: React.FC<GameSetupProps> = ({
  user,
  isOffline,
  onToggleOffline,
  onOpenLeaderboard,
  onOpenGlobe3D,
  onOpenGeoGuessr,
  onOpenDailyStreak,
  onOpenFlagWordle,
  onOpenSprint60s,
  onOpenHigherLower,
  onOpenShare,
  onOpenEmpiresGuide,
  onOpenSpinWheel,
  onOpenCoinShop,
  onOpenVip,
  onOpenDonation,
  onUserUpdate,
  onStartGame,
  onOpenOnlineLobby,
}) => {
  const { t } = useTranslation();

  // Daily Streak Data
  const streakData = getDailyStreak();
  const todayStr = getTodayDateString();
  const isClaimedToday = streakData.lastClaimDate === todayStr;
  const currentReward = getStreakRewardDetails(streakData.currentStreak);

  // Selected Level for Quick Play Launch Modal
  const [selectedLevel, setSelectedLevel] = useState<LevelItem | null>(null);
  const [selectedLevelNumber, setSelectedLevelNumber] = useState<number>(1);
  const [difficulty, setDifficulty] = useState<Difficulty>("moyen");
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [timePerQuestion, setTimePerQuestion] = useState<number>(15);
  const [aiPersonality, setAiPersonality] = useState<AIPersonality>("savante");

  // Unlock Modal State
  const [levelToUnlock, setLevelToUnlock] = useState<LevelItem | null>(null);
  const [unlockFeedback, setUnlockFeedback] = useState<string>("");

  const userCoins = user.coins ?? 750;
  const unlockedIds = user.unlockedLevels ?? [
    "level_flags_1",
    "level_capitals_1",
    "level_discoveries_1",
    "level_history_1",
    "level_maps_1",
    "level_duel_ai",
    "level_duel_2v2",
  ];

  const userCategoryLevels = user.categoryLevels || {
    flags: 1,
    capitals: 1,
    discoveries: 1,
    history: 1,
    rivers_mountains: 1,
    culture_generale: 1,
    empires: 1,
    surface_population: 1,
  };

  const getCategoryTitle = (cat: QuestionCategory, lvlId: string): string => {
    switch (cat) {
      case "flags":
        return lvlId === "level_paint_1" ? t("paintFlag", "PEINDRE LE DRAPEAU") : t("flags", "DRAPEAUX DES PAYS");
      case "capitals":
        return t("capitals", "CAPITALES DU MONDE");
      case "discoveries":
        return t("discoveries", "DÉCOUVERTES & EXPLORATEURS");
      case "history":
        return t("history", "HISTOIRE DU MONDE");
      case "rivers_mountains":
        return t("geography", "CARTES & GÉOGRAPHIE");
      case "culture_generale":
        return t("monuments", "LIEUX & MONUMENTS");
      case "empires":
        return t("empires", "GRANDS EMPIRES");
      case "surface_population":
        return t("records", "SUPERFICIES & RECORDS");
      default:
        return lvlId === "level_duel_2v2" ? t("teams2v2", "BATAILLE 2V2 ÉQUIPES") : t("soloAi", "DUEL 1V1 VS BOT IA");
    }
  };

  const dynamicLevels: LevelItem[] = DEFAULT_LEVELS.map((lvl) => {
    if (lvl.mode === "solo_ai" || lvl.mode === "team_2v2" || lvl.isVipOnly) {
      return {
        ...lvl,
        name: lvl.isVipOnly ? lvl.name : getCategoryTitle(lvl.category, lvl.id),
      };
    }
    const catLvl = userCategoryLevels[lvl.category] || 1;
    const baseName = getCategoryTitle(lvl.category, lvl.id);

    return {
      ...lvl,
      name: `${baseName} ${catLvl}`,
    };
  });

  const isLevelUnlocked = (level: LevelItem): boolean => {
    if (level.id === "level_higher_lower") {
      return true;
    }
    if (level.isVipOnly) {
      return !!user.isVip;
    }
    if (user.isVip || user.infiniteCoins) return true;
    if (level.unlockCost === 0) return true;
    return unlockedIds.includes(level.id);
  };

  const handleLevelClick = (level: LevelItem) => {
    sounds.playClick();
    if (level.id === "level_higher_lower") {
      if (onOpenHigherLower) onOpenHigherLower();
      return;
    }
    if (level.isVipOnly && !user.isVip) {
      if (onOpenVip) {
        onOpenVip();
      } else {
        setLevelToUnlock(level);
      }
      return;
    }

    if (isLevelUnlocked(level)) {
      if (level.mode === "team_2v2") {
        onOpenOnlineLobby({
          mode: "team_2v2",
          category: level.category,
          questionCount: 10,
          timePerQuestion: 15,
          difficulty: "moyen",
          aiPersonality: "savante",
          isOfflineMode: isOffline,
          level: 1,
        });
        return;
      }
      const catLvl = userCategoryLevels[level.category] || 1;
      setSelectedLevelNumber(catLvl);
      setSelectedLevel(level);
    } else {
      setLevelToUnlock(level);
      setUnlockFeedback("");
    }
  };

  const handleConfirmUnlock = (level: LevelItem) => {
    if (userCoins >= level.unlockCost) {
      sounds.playWin();
      const updatedCoins = userCoins - level.unlockCost;
      const updatedUnlocked = [...unlockedIds, level.id];

      const updatedUser: UserAccount = {
        ...user,
        coins: updatedCoins,
        unlockedLevels: updatedUnlocked,
      };

      saveUser(updatedUser);
      if (onUserUpdate) onUserUpdate(updatedUser);

      setUnlockFeedback(`${t("unlockedSuccess", "Niveau débloqué avec succès !")} 🎉`);
      setTimeout(() => {
        setLevelToUnlock(null);
        setSelectedLevel(level);
      }, 1000);
    } else {
      sounds.playClick();
      setUnlockFeedback(t("notEnoughCoins", "Pièces insuffisantes ! Tournez la roue ou ouvrez la boutique."));
    }
  };

  const handleLaunchGame = () => {
    if (!selectedLevel) return;
    sounds.playClick();

    const settings: GameSettings = {
      mode: selectedLevel.mode || "solo_ai",
      category: selectedLevel.category,
      questionCount,
      timePerQuestion,
      difficulty,
      aiPersonality,
      level: selectedLevelNumber,
      isOfflineMode: isOffline,
    };

    onStartGame(settings);
    setSelectedLevel(null);
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden text-slate-100 flex flex-col items-center pb-8 px-2 sm:px-6 pt-3 animate-fadeIn">
      <div className="w-full max-w-4xl mx-auto space-y-4 sm:space-y-5">
        {/* TOP HERO BUTTONS: Champions Quiz & Spin Wheel */}
        <div className="grid grid-cols-2 gap-2 sm:gap-4 mt-1">
          {/* Button 1: Champions Quiz / Classement in Luminous Cyan/Blue 3D */}
          <button
            onClick={() => {
              sounds.playClick();
              if (onOpenLeaderboard) onOpenLeaderboard();
            }}
            className="game-btn-3d-cyan py-3 sm:py-4 px-2.5 sm:px-5 rounded-2xl sm:rounded-3xl flex items-center justify-between group cursor-pointer transition hover:scale-[1.02] active:scale-95 text-white text-left relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/25 rounded-t-2xl sm:rounded-t-3xl pointer-events-none" />

            <div className="flex items-center gap-2 sm:gap-3.5 z-10 min-w-0">
              <div className="w-10 h-10 sm:w-13 sm:h-13 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-blue-700 via-indigo-600 to-cyan-400 border-2 border-cyan-200 flex items-center justify-center text-xl sm:text-3xl shadow-lg shrink-0 group-hover:rotate-6 transition-transform">
                🏆
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-[9px] sm:text-xs uppercase font-black tracking-wider text-sky-100 truncate">
                    {t("tournamentsDuels", "Tournois & Duels")}
                  </span>
                </div>
                <h3 className="text-xs sm:text-lg font-black tracking-tight leading-tight uppercase font-heading text-white drop-shadow truncate">
                  {t("championsQuiz", "Champions Quiz")}
                </h3>
                <span className="text-[11px] sm:text-xs font-bold text-sky-200 hidden sm:block">
                  {t("worldRanking", "Classement Mondial →")}
                </span>
              </div>
            </div>

            <ChevronRight className="w-5 h-5 text-white stroke-[3] hidden sm:block group-hover:translate-x-1 transition-transform z-10" />
          </button>

          {/* Button 2: Spin Wheel in Deep Royal Blue 3D */}
          <button
            onClick={() => {
              sounds.playClick();
              if (onOpenSpinWheel) onOpenSpinWheel();
            }}
            className="game-blue-bar py-3 sm:py-4 px-2.5 sm:px-5 rounded-2xl sm:rounded-3xl flex items-center justify-between group cursor-pointer transition hover:scale-[1.02] active:scale-95 text-white text-left relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/20 rounded-t-2xl sm:rounded-t-3xl pointer-events-none" />

            <div className="flex items-center gap-2 sm:gap-3.5 z-10 min-w-0">
              <div className="w-10 h-10 sm:w-13 sm:h-13 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-blue-600 via-sky-500 to-cyan-300 border-2 border-cyan-200 flex items-center justify-center text-xl sm:text-3xl shadow-lg shrink-0 group-hover:rotate-12 transition-transform">
                🎡
              </div>
              <div className="min-w-0">
                <span className="text-[9px] sm:text-xs uppercase font-black tracking-wider text-cyan-300 truncate block">
                  {t("giftsBonus", "Cadeaux & Bonus")}
                </span>
                <h3 className="text-xs sm:text-lg font-black tracking-tight leading-tight uppercase font-heading text-white drop-shadow truncate">
                  {t("spinWheel", "Roue Fortune")}
                </h3>
                <span className="text-[11px] sm:text-xs font-bold text-sky-200 hidden sm:block">
                  {t("spinAndWin", "Tourner & Gagner →")}
                </span>
              </div>
            </div>

            <ChevronRight className="w-5 h-5 text-cyan-300 stroke-[3] hidden sm:block group-hover:translate-x-1 transition-transform z-10" />
          </button>
        </div>

        {/* DAILY STREAK RETENTION HERO BANNER */}
        <div
          onClick={() => {
            sounds.playClick();
            if (onOpenDailyStreak) onOpenDailyStreak();
          }}
          className="p-3 sm:p-4 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#180a3a] via-[#241355] to-[#0f1f4d] border-2 border-amber-400/70 shadow-xl flex items-center justify-between gap-2.5 sm:gap-3 cursor-pointer group hover:scale-[1.01] transition-all relative overflow-hidden w-full max-w-full"
        >
          <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center gap-2.5 sm:gap-3 z-10 min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-300 border-2 border-yellow-200 flex items-center justify-center text-xl sm:text-2xl shadow-lg shadow-orange-500/30 shrink-0 group-hover:scale-110 transition-transform">
              🔥
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[9px] sm:text-xs uppercase font-black tracking-wider text-amber-300">
                  Série Active
                </span>
                <span className="px-1.5 py-0.2 rounded-full text-[9px] sm:text-[10px] font-black bg-amber-400/20 text-yellow-200 border border-amber-300/40">
                  Jour {streakData.currentStreak}
                </span>
              </div>
              <h4 className="text-xs sm:text-base font-black text-white font-heading truncate">
                {streakData.currentStreak} {streakData.currentStreak > 1 ? "Jours Consécutifs" : "Jour de Jeu"} !
              </h4>
              <p className="text-[10px] sm:text-xs text-sky-200 line-clamp-1 sm:line-clamp-none">
                {isClaimedToday
                  ? "Bonus du jour déjà récupéré • À demain !"
                  : `Bonus : +${currentReward.coins} 🪙 +${currentReward.stars} ⭐ • Réclamer !`}
              </p>
            </div>
          </div>

          <div className="z-10 shrink-0">
            {!isClaimedToday ? (
              <span className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl game-btn-3d-yellow text-slate-950 font-black text-[11px] sm:text-xs uppercase tracking-wide shadow border border-yellow-200 flex items-center gap-1 animate-pulse">
                <Gift className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Réclamer</span>
              </span>
            ) : (
              <span className="px-2 sm:px-3 py-1 sm:py-2 rounded-xl sm:rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 font-bold text-[10px] sm:text-xs flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span className="hidden xs:inline">Validé</span>
              </span>
            )}
          </div>
        </div>

        {/* Quick Mode Shortcuts Bar in Blue Harmony */}
        <div className="w-full max-w-full overflow-x-auto pb-1 text-xs">
          <div className="flex items-center gap-2 min-w-max">
            {/* Donation Support Button (Direct Home Access) */}
            {onOpenDonation && (
              <button
                onClick={() => {
                  sounds.playClick();
                  onOpenDonation();
                }}
                className="px-3 py-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-pink-600 via-rose-600 to-pink-700 hover:from-pink-500 hover:to-rose-500 border-2 border-pink-300 text-white font-black transition flex items-center gap-1.5 whitespace-nowrap shadow-lg shadow-pink-500/25 cursor-pointer active:scale-95 text-xs animate-pulse"
                title="Faire un don & Soutenir le développement"
              >
                <Heart className="w-3.5 h-3.5 text-white fill-white" />
                <span>Faire un Don 💖</span>
              </button>
            )}

            {/* Higher or Lower 1v1 Clash Button */}
            {onOpenHigherLower && (
              <button
                onClick={() => {
                  sounds.playClick();
                  onOpenHigherLower();
                }}
                className="px-3 py-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 border-2 border-orange-300 text-white font-black transition flex items-center gap-1.5 whitespace-nowrap shadow cursor-pointer active:scale-95 text-xs"
              >
                <span className="text-sm">⚖️</span>
                <span>Plus / Moins</span>
              </button>
            )}

            <button
              onClick={() => {
                sounds.playClick();
                onOpenOnlineLobby({
                  mode: "solo_ai",
                  category: "all",
                  questionCount: 10,
                  timePerQuestion: 15,
                  difficulty: "moyen",
                  aiPersonality: "savante",
                  isOfflineMode: isOffline,
                });
              }}
              className="px-3 py-2 rounded-xl sm:rounded-2xl bg-[#112a63] hover:bg-[#183c8c] border-2 border-cyan-400/40 text-cyan-200 font-bold transition flex items-center gap-1.5 whitespace-nowrap shadow cursor-pointer active:scale-95 text-xs"
            >
              <Users className="w-3.5 h-3.5 text-cyan-300" />
              <span>{t("online1v1", "1v1 En Ligne")}</span>
            </button>

            <button
              onClick={() => {
                sounds.playClick();
                onOpenOnlineLobby({
                  mode: "team_2v2",
                  category: "all",
                  questionCount: 10,
                  timePerQuestion: 15,
                  difficulty: "moyen",
                  aiPersonality: "savante",
                  isOfflineMode: isOffline,
                });
              }}
              className="px-3 py-2 rounded-xl sm:rounded-2xl bg-[#112a63] hover:bg-[#183c8c] border-2 border-blue-400/50 text-sky-200 font-bold transition flex items-center gap-1.5 whitespace-nowrap shadow cursor-pointer active:scale-95 text-xs"
            >
              <Shield className="w-3.5 h-3.5 text-sky-300" />
              <span>{t("teams2v2", "2v2 Équipes")}</span>
            </button>

            {/* Sprint 60s Speed Mode */}
            {onOpenSprint60s && (
              <button
                onClick={() => {
                  sounds.playClick();
                  onOpenSprint60s();
                }}
                className="px-3 py-2 rounded-xl sm:rounded-2xl game-btn-3d-red text-white font-black transition flex items-center gap-1.5 whitespace-nowrap shadow cursor-pointer active:scale-95 border border-rose-300 text-xs"
              >
                <span className="text-sm">⚡</span>
                <span>Sprint 60s</span>
              </button>
            )}

            {/* Flag Wordle Mode */}
            {onOpenFlagWordle && (
              <button
                onClick={() => {
                  sounds.playClick();
                  onOpenFlagWordle();
                }}
                className="px-3 py-2 rounded-xl sm:rounded-2xl game-btn-3d-yellow text-slate-950 font-black transition flex items-center gap-1.5 whitespace-nowrap shadow cursor-pointer active:scale-95 border border-yellow-200 text-xs"
              >
                <span className="text-sm">🔤</span>
                <span>Lettres</span>
              </button>
            )}

            <button
              onClick={() => {
                sounds.playClick();
                if (onOpenEmpiresGuide) onOpenEmpiresGuide();
              }}
              className="px-3 py-2 rounded-xl sm:rounded-2xl bg-[#112a63] hover:bg-[#183c8c] border-2 border-indigo-400/50 text-indigo-200 font-bold transition flex items-center gap-1.5 whitespace-nowrap shadow cursor-pointer active:scale-95 text-xs"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-300" />
              <span>{t("knowledgeEmpires", "Savoirs & Empires")}</span>
            </button>

            <button
              onClick={() => {
                sounds.playClick();
                if (onOpenShare) onOpenShare();
              }}
              className="px-3 py-2 rounded-xl sm:rounded-2xl bg-[#112a63] hover:bg-[#183c8c] border-2 border-sky-400/50 text-sky-200 font-bold transition flex items-center gap-1.5 whitespace-nowrap shadow cursor-pointer active:scale-95 text-xs"
            >
              <Share2 className="w-3.5 h-3.5 text-sky-300" />
              <span>{t("invite", "Inviter")}</span>
            </button>

            <button
              onClick={() => {
                sounds.playClick();
                onToggleOffline();
              }}
              className={`px-3 py-2 rounded-xl sm:rounded-2xl border-2 font-bold transition flex items-center gap-1.5 whitespace-nowrap shadow cursor-pointer active:scale-95 text-xs ${
                isOffline
                  ? "bg-blue-900/60 border-blue-400/50 text-blue-200"
                  : "bg-cyan-500/20 border-cyan-400/60 text-cyan-300"
              }`}
            >
              {isOffline ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
              <span>{isOffline ? t("offline", "Hors-Ligne") : t("online", "En Ligne")}</span>
            </button>
          </div>
        </div>

        {/* SECTION TITLE: NIVEAUX DU JEU in Blue Glow */}
        <div className="flex items-center justify-between px-1 pt-1">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-6 rounded-full bg-gradient-to-b from-cyan-400 to-blue-600 shadow-md shadow-cyan-500/30" />
            <h2 className="text-lg sm:text-xl font-black text-white font-heading uppercase tracking-wide">
              {t("levelsCampaigns", "Niveaux & Campagnes")}
            </h2>
          </div>
          <span className="text-xs text-cyan-300 font-bold bg-blue-950/80 px-2.5 py-1 rounded-xl border border-cyan-500/30">
            {unlockedIds.length} {t("levelsUnlocked", "Niveaux Débloqués")}
          </span>
        </div>

        {/* LEVEL LIST */}
        <div className="space-y-3">
          {dynamicLevels.map((lvl) => {
            const unlocked = isLevelUnlocked(lvl);
            const userProgress = user.levelProgress?.[lvl.id];
            const currentProg = userProgress?.current ?? lvl.currentCount;
            const totalProg = userProgress?.total ?? lvl.totalCount;
            const isCompleted = userProgress?.completed ?? lvl.completed;
            const percent = Math.min(100, Math.round((currentProg / totalProg) * 100));

            return (
              <div
                key={lvl.id}
                onClick={() => handleLevelClick(lvl)}
                className={`game-blue-bar rounded-3xl p-3.5 sm:p-4.5 flex items-center justify-between gap-3 sm:gap-4 relative overflow-hidden cursor-pointer transition ${
                  !unlocked ? "opacity-85 hover:opacity-100" : ""
                }`}
              >
                {/* Left: Level Icon */}
                <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                  {/* Visual: Real Image or Flag with Emoji Badge */}
                  <div className="relative w-13 h-13 sm:w-15 sm:h-15 rounded-2xl overflow-hidden border-2 border-cyan-400/50 shadow-lg shrink-0 bg-slate-900 flex items-center justify-center">
                    {lvl.imageThumbnail ? (
                      <img
                        src={lvl.imageThumbnail}
                        alt={lvl.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        loading="eager"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.src = getOfflineFlagDataUri(lvl.countryFlag || "un", lvl.name);
                        }}
                      />
                    ) : lvl.countryFlag ? (
                      <img
                        src={`https://flagcdn.com/w160/${lvl.countryFlag.toLowerCase()}.png`}
                        alt={lvl.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.src = getOfflineFlagDataUri(lvl.countryFlag || "un", lvl.name);
                        }}
                      />
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-br ${lvl.iconBg} flex items-center justify-center text-2xl sm:text-3xl`}>
                        {lvl.icon}
                      </div>
                    )}
                    <span className="absolute bottom-0.5 right-0.5 text-xs filter drop-shadow bg-slate-950/70 rounded-full px-1">
                      {lvl.icon}
                    </span>
                  </div>

                  {/* Middle: Title, Subtitle & Progress Bar */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm sm:text-base font-black text-white uppercase tracking-wide truncate">
                        {lvl.name}
                      </h3>
                      {isCompleted && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/30 border border-emerald-400/60 text-emerald-300 text-[10px] font-black uppercase flex items-center gap-1 shrink-0">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          ✓
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] sm:text-xs text-sky-200 truncate font-medium">
                      {lvl.subtitle}
                    </p>

                    {/* Progress bar or State indicator */}
                    {unlocked ? (
                      <div className="flex items-center gap-2 max-w-xs">
                        <div className="flex-1 h-2 sm:h-2.5 rounded-full bg-slate-950/80 border border-blue-400/30 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isCompleted
                                ? "bg-gradient-to-r from-emerald-400 to-green-300"
                                : lvl.isVipOnly
                                ? "bg-gradient-to-r from-amber-400 to-yellow-300"
                                : "bg-gradient-to-r from-cyan-400 to-sky-300"
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className="text-[10px] sm:text-[11px] font-extrabold text-sky-300 font-mono shrink-0">
                          {lvl.isVipOnly ? "VIP Actif" : isCompleted ? "24/24" : `${currentProg}/${totalProg}`}
                        </span>
                      </div>
                    ) : lvl.isVipOnly ? (
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                        <Crown className="w-3.5 h-3.5 text-amber-400" />
                        <span>Pass VIP Royal (1,00 €) • Accès Illimité</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                        <Lock className="w-3.5 h-3.5 text-amber-400" />
                        <span>{t("locked", "Verrouillé")} • {lvl.unlockCost} 🪙</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Action button or Lock padlock */}
                <div className="shrink-0 pl-1">
                  {unlocked ? (
                    <button
                      type="button"
                      className="game-btn-3d-green px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl text-white font-black text-xs sm:text-sm uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-md hover:scale-105"
                    >
                      <Play className="w-3.5 h-3.5 fill-white text-white" />
                      <span>{t("launchLevel", "Jouer")}</span>
                    </button>
                  ) : lvl.isVipOnly ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onOpenVip) onOpenVip();
                      }}
                      className="game-blue-bar px-3 sm:px-4 py-2 rounded-2xl text-cyan-300 font-black text-xs uppercase flex items-center gap-1.5 cursor-pointer shadow-md hover:scale-105 border border-cyan-400"
                    >
                      <Crown className="w-3.5 h-3.5 text-cyan-300" />
                      <span>Devenir VIP (1€)</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-2xl bg-blue-950/70 border-2 border-cyan-400/60 text-cyan-300 font-black text-xs uppercase shadow-md">
                      <Lock className="w-3.5 h-3.5 text-cyan-300" />
                      <span>{lvl.unlockCost} 🪙</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* DONATION & SUPPORT SERVER CARD */}
        {onOpenDonation && (
          <div
            onClick={() => {
              sounds.playClick();
              onOpenDonation();
            }}
            className="p-4 rounded-3xl bg-gradient-to-r from-pink-950/80 via-rose-950/70 to-slate-950 border-2 border-pink-500/50 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3 cursor-pointer group hover:scale-[1.01] transition-all relative overflow-hidden"
          >
            <div className="flex items-center gap-3.5 min-w-0 w-full sm:w-auto">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-600 via-rose-500 to-amber-400 border-2 border-pink-300 flex items-center justify-center text-2xl shadow-lg shadow-pink-500/30 shrink-0 group-hover:scale-110 transition-transform">
                💖
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] uppercase font-black tracking-wider text-pink-300">
                    Soutien aux Développeurs
                  </span>
                  <span className="px-2 py-0.2 rounded-full text-[9px] font-black bg-pink-500/20 text-pink-200 border border-pink-400/40">
                    Don Libre
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-black text-white font-heading">
                  Soutenir l'Évolution de SoykGames
                </h4>
                <p className="text-xs text-slate-300 line-clamp-1 sm:line-clamp-none">
                  Faites un don du montant de votre choix pour financer le serveur et les prochaines mises à jour !
                </p>
              </div>
            </div>

            <button
              type="button"
              className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-black text-xs uppercase tracking-wider transition cursor-pointer shadow-lg shadow-pink-900/40 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Heart className="w-3.5 h-3.5 fill-white text-white" />
              <span>Faire un Don</span>
            </button>
          </div>
        )}
      </div>

      {/* QUICK PLAY LAUNCH MODAL */}
      {selectedLevel && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-gradient-to-b from-[#16336e] via-[#0f2452] to-[#071330] border-2 border-cyan-400/50 rounded-3xl max-w-md w-full p-6 relative shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-cyan-400/20 pb-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${selectedLevel.iconBg} flex items-center justify-center text-2xl shadow-md border border-white/30`}
                >
                  {selectedLevel.icon}
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white uppercase font-heading">
                    {selectedLevel.name}
                  </h3>
                  <p className="text-xs text-sky-200">{selectedLevel.subtitle}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedLevel(null)}
                className="p-2 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Match Configurations */}
            <div className="space-y-4">
              {/* 1. Level Selector (Prominent at top) */}
              {selectedLevel.category !== "all" && (
                <div className="p-3 rounded-2xl bg-slate-950/60 border-2 border-cyan-400/30">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                      <span>🎯</span>
                      <span>{t("selectLevel", "Choisir le Niveau")} :</span>
                    </label>
                    <span className="text-xs font-black text-amber-300 px-2 py-0.5 rounded-lg bg-blue-950 border border-amber-400/40">
                      {t("currentLevel", "Niveau")} {selectedLevelNumber} / {selectedLevel.totalCount}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2 max-h-48 overflow-y-auto p-1.5 rounded-xl bg-slate-950/80 border border-blue-900/60 shadow-inner">
                    {Array.from(
                      { length: selectedLevel.totalCount || 40 },
                      (_, i) => i + 1
                    ).map((lvlNum) => {
                      const maxUnlocked = Math.max(
                        userCategoryLevels[selectedLevel.category] || 1,
                        user.infiniteCoins || user.isVip ? selectedLevel.totalCount : 1
                      );
                      const isUnlocked = lvlNum <= maxUnlocked;
                      const isSelected = selectedLevelNumber === lvlNum;

                      return (
                        <button
                          key={`lvl_pick_${lvlNum}`}
                          disabled={!isUnlocked}
                          onClick={() => {
                            sounds.playClick();
                            setSelectedLevelNumber(lvlNum);
                          }}
                          className={`py-2.5 px-1 rounded-xl text-xs font-black transition cursor-pointer border flex flex-col items-center justify-center gap-0.5 active:scale-95 ${
                            isSelected
                              ? "bg-gradient-to-r from-emerald-500 to-green-600 text-white border-white shadow-xl scale-105 ring-2 ring-emerald-300"
                              : isUnlocked
                              ? "bg-[#0f2862] text-sky-200 border-blue-400/40 hover:border-cyan-400 hover:bg-[#163b8c]"
                              : "bg-slate-900/50 text-slate-500 border-slate-800 cursor-not-allowed opacity-40"
                          }`}
                        >
                          <span className="font-heading">Niv. {lvlNum}</span>
                          {lvlNum < (userCategoryLevels[selectedLevel.category] || 1) ? (
                            <span className="text-[9px] text-emerald-400 font-bold">✓ Fini</span>
                          ) : lvlNum === (userCategoryLevels[selectedLevel.category] || 1) ? (
                            <span className="text-[9px] text-amber-300 font-bold">★ Actuel</span>
                          ) : isUnlocked ? (
                            <span className="text-[9px] text-cyan-300 font-bold">Libre</span>
                          ) : (
                            <span className="text-[9px] text-slate-500 font-bold">🔒</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 2. Direct Launch Game Button (Placed prominently right below level selection) */}
              <button
                onClick={handleLaunchGame}
                className="w-full py-4 rounded-2xl game-btn-3d-green text-white font-black text-sm sm:text-base uppercase tracking-wider transition cursor-pointer shadow-2xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 border border-emerald-300 font-heading"
              >
                <Play className="w-5 h-5 fill-white text-white" />
                <span>
                  {selectedLevel.category !== "all"
                    ? `${t("launchLevel", "Lancer le Niveau")} ${selectedLevelNumber} ➔`
                    : t("launchGame", "LANCER LA PARTIE ! ➔")}
                </span>
              </button>

              {/* 3. Difficulty Options */}
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-sky-300 mb-1.5">
                  {t("difficulty", "Difficulté")} :
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["facile", "moyen", "expert"] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      onClick={() => {
                        sounds.playClick();
                        setDifficulty(d);
                      }}
                      className={`py-2 rounded-xl text-xs font-black uppercase transition cursor-pointer border ${
                        difficulty === d
                          ? "bg-cyan-500 text-white border-cyan-300 shadow-md scale-[1.02]"
                          : "bg-[#0b1b42] text-sky-200 border-blue-400/30 hover:border-blue-400"
                      }`}
                    >
                      {d === "facile" ? `${t("easy", "Facile")} 🌱` : d === "moyen" ? `${t("medium", "Moyen")} ⚡` : `${t("expert", "Expert")} 🔥`}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Number of Questions & Time Per Question side-by-side on tablet/desktop */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Number of Questions */}
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-sky-300 mb-1.5">
                    {t("questionCount", "Questions")} :
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[5, 10, 15, 20].map((num) => (
                      <button
                        key={num}
                        onClick={() => {
                          sounds.playClick();
                          setQuestionCount(num);
                        }}
                        className={`py-2 rounded-xl text-xs font-black transition cursor-pointer border text-center ${
                          questionCount === num
                            ? "bg-cyan-400 text-slate-950 border-cyan-300 shadow-md font-extrabold"
                            : "bg-[#0b1b42] text-sky-200 border-blue-400/30 hover:border-blue-400"
                        }`}
                      >
                        {num} Qs
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time per Question */}
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-sky-300 mb-1.5">
                    {t("chrono", "Chrono")} :
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[10, 15, 20].map((sec) => (
                      <button
                        key={sec}
                        onClick={() => {
                          sounds.playClick();
                          setTimePerQuestion(sec);
                        }}
                        className={`py-2 rounded-xl text-xs font-black transition cursor-pointer border text-center ${
                          timePerQuestion === sec
                            ? "bg-emerald-500 text-white border-emerald-300 shadow-md font-extrabold"
                            : "bg-[#0b1b42] text-sky-200 border-blue-400/30 hover:border-blue-400"
                        }`}
                      >
                        ⏱️ {sec}s
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* UNLOCK LEVEL MODAL */}
      {levelToUnlock && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-gradient-to-b from-[#1a3875] via-[#102550] to-[#071330] border-2 border-cyan-400/60 rounded-3xl max-w-md w-full p-6 relative shadow-2xl text-center space-y-4">
            <button
              onClick={() => setLevelToUnlock(null)}
              className="absolute top-4 right-4 p-2 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              className={`w-16 h-16 mx-auto rounded-3xl bg-gradient-to-br ${levelToUnlock.iconBg} border-2 border-white/40 flex items-center justify-center text-3xl shadow-xl`}
            >
              {levelToUnlock.icon}
            </div>

            <div>
              <h3 className="text-xl font-black text-white uppercase font-heading">
                {t("unlockThisLevel", "Débloquer")} « {levelToUnlock.name} »
              </h3>
              <p className="text-xs text-sky-200 mt-1">{levelToUnlock.subtitle}</p>
            </div>

            {/* Price Box */}
            <div className="p-4 rounded-2xl bg-blue-950/80 border border-cyan-400/40 flex items-center justify-between">
              <div className="text-left">
                <span className="text-[10px] uppercase font-black tracking-wider text-sky-300 block">
                  {t("unlockCost", "Prix de déverrouillage")}
                </span>
                <span className="text-lg font-black text-cyan-300 flex items-center gap-1">
                  🪙 {levelToUnlock.unlockCost} {t("coins", "Pièces")}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-black tracking-wider text-sky-300 block">
                  {t("yourBalance", "Votre Solde")}
                </span>
                <span className="text-sm font-black text-white">
                  {userCoins} 🪙
                </span>
              </div>
            </div>

            {unlockFeedback && (
              <p className="text-xs font-bold text-cyan-300 animate-fadeIn">{unlockFeedback}</p>
            )}

            {/* Actions */}
            <div className="space-y-2">
              <button
                onClick={() => handleConfirmUnlock(levelToUnlock)}
                className="w-full py-3.5 rounded-2xl game-btn-3d-green text-white font-black text-xs uppercase tracking-wider transition cursor-pointer shadow-lg hover:scale-102 active:scale-95"
              >
                {t("unlock", "Débloquer")} ({levelToUnlock.unlockCost} 🪙)
              </button>

              <button
                onClick={() => {
                  setLevelToUnlock(null);
                  if (onOpenSpinWheel) onOpenSpinWheel();
                }}
                className="w-full py-2.5 rounded-xl bg-cyan-600/30 hover:bg-cyan-600/50 border border-cyan-400/40 text-cyan-200 text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>🎡 {t("spinWheel", "Roue de la Fortune")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
