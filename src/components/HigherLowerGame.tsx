import React, { useState, useEffect } from "react";
import { WORLD_COUNTRIES, DetailedCountry } from "../data/allWorldCountries";
import { UserAccount } from "../types";
import { sounds } from "../utils/sound";
import { saveUser } from "../utils/storage";
import { useTranslation } from "../utils/i18n";
import { getLocalizedCountryName, getLocalizedCapitalName, getLocalizedContinent } from "../data/countryTranslations";
import { Flag3D } from "./Flag3D";
import {
  ArrowUp,
  ArrowDown,
  Trophy,
  Flame,
  RotateCcw,
  X,
  Sparkles,
  Coins,
  HelpCircle,
} from "lucide-react";

interface HigherLowerGameProps {
  user: UserAccount;
  onClose: () => void;
  onUserUpdate: (user: UserAccount) => void;
}

type MetricType = "area" | "population";

interface GameRound {
  leftCountry: DetailedCountry;
  rightCountry: DetailedCountry;
  metric: MetricType;
}

export function HigherLowerGame({ user, onClose, onUserUpdate }: HigherLowerGameProps) {
  const { t, language } = useTranslation();
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(user.higherLowerBestStreak || 0);
  const [metricMode, setMetricMode] = useState<"mixed" | "area" | "population">("mixed");
  const [currentRound, setCurrentRound] = useState<GameRound | null>(null);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [, setUserChoice] = useState<"higher" | "lower" | null>(null);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [coinsEarned, setCoinsEarned] = useState<number>(0);
  const [xpEarned, setXpEarned] = useState<number>(0);
  const [hintUsed, setHintUsed] = useState<boolean>(false);
  const [hintMessage, setHintMessage] = useState<string | null>(null);

  // Generate next pair
  const getNextRound = (prevRight?: DetailedCountry): GameRound => {
    const activeMetric: MetricType =
      metricMode === "mixed"
        ? Math.random() > 0.5
          ? "area"
          : "population"
        : metricMode;

    let left: DetailedCountry;
    if (prevRight) {
      left = prevRight;
    } else {
      left = WORLD_COUNTRIES[Math.floor(Math.random() * WORLD_COUNTRIES.length)];
    }

    let right: DetailedCountry;
    let attempts = 0;
    do {
      right = WORLD_COUNTRIES[Math.floor(Math.random() * WORLD_COUNTRIES.length)];
      attempts++;
    } while (
      (right.code === left.code ||
        (activeMetric === "area" && right.area === left.area) ||
        (activeMetric === "population" && right.population === left.population)) &&
      attempts < 30
    );

    return {
      leftCountry: left,
      rightCountry: right,
      metric: activeMetric,
    };
  };

  useEffect(() => {
    startNewGame();
  }, [metricMode]);

  const startNewGame = () => {
    const firstRound = getNextRound();
    setCurrentRound(firstRound);
    setIsRevealed(false);
    setIsCorrect(null);
    setUserChoice(null);
    setIsGameOver(false);
    setStreak(0);
    setCoinsEarned(0);
    setXpEarned(0);
    setHintUsed(false);
    setHintMessage(null);
  };

  const handleGuess = (choice: "higher" | "lower") => {
    if (isRevealed || !currentRound || isGameOver) return;

    setUserChoice(choice);
    setIsRevealed(true);

    const { leftCountry, rightCountry, metric } = currentRound;
    let correct = false;

    if (metric === "area") {
      if (choice === "higher") {
        correct = rightCountry.area >= leftCountry.area;
      } else {
        correct = rightCountry.area <= leftCountry.area;
      }
    } else {
      if (choice === "higher") {
        correct = rightCountry.population >= leftCountry.population;
      } else {
        correct = rightCountry.population <= leftCountry.population;
      }
    }

    setIsCorrect(correct);

    if (correct) {
      sounds.playCorrect();
      const newStreak = streak + 1;
      setStreak(newStreak);

      const earnedCoinsThisRound = 10 + newStreak * 2;
      const earnedXpThisRound = 20 + newStreak * 5;
      setCoinsEarned((prev) => prev + earnedCoinsThisRound);
      setXpEarned((prev) => prev + earnedXpThisRound);

      const newBest = Math.max(bestStreak, newStreak);
      if (newBest > bestStreak) {
        setBestStreak(newBest);
      }

      // Update global user persistence
      const updatedUser: UserAccount = {
        ...user,
        coins: (user.coins ?? 0) + earnedCoinsThisRound,
        xp: (user.xp ?? 0) + earnedXpThisRound,
        higherLowerBestStreak: newBest,
        totalAnswersCount: (user.totalAnswersCount ?? 0) + 1,
        correctAnswersCount: (user.correctAnswersCount ?? 0) + 1,
      };
      onUserUpdate(updatedUser);
      saveUser(updatedUser);

      // Auto advance after short delay
      setTimeout(() => {
        const next = getNextRound(rightCountry);
        setCurrentRound(next);
        setIsRevealed(false);
        setIsCorrect(null);
        setUserChoice(null);
        setHintUsed(false);
        setHintMessage(null);
      }, 1600);
    } else {
      sounds.playWrong();
      // Update global user statistics
      const updatedUser: UserAccount = {
        ...user,
        coins: (user.coins ?? 0) + coinsEarned,
        xp: (user.xp ?? 0) + xpEarned,
        higherLowerBestStreak: Math.max(bestStreak, streak),
        totalAnswersCount: (user.totalAnswersCount ?? 0) + 1,
      };
      onUserUpdate(updatedUser);
      saveUser(updatedUser);

      setTimeout(() => {
        setIsGameOver(true);
      }, 1600);
    }
  };

  const handleUseHint = () => {
    if (hintUsed || isRevealed || !currentRound) return;
    const cost = 15;
    if ((user.coins ?? 0) < cost) {
      sounds.playWrong();
      setHintMessage(t("notEnoughCoins", "Pièces insuffisantes pour un indice !"));
      return;
    }

    sounds.playClick();
    const updatedUser: UserAccount = {
      ...user,
      coins: (user.coins ?? 0) - cost,
    };
    onUserUpdate(updatedUser);
    saveUser(updatedUser);

    setHintUsed(true);
    const { leftCountry, rightCountry, metric } = currentRound;
    if (metric === "area") {
      const ratio = rightCountry.area / leftCountry.area;
      if (ratio > 2) {
        setHintMessage(t("hintMuchLarger", "Indice : Ce pays est BEAUCOUP plus vaste !"));
      } else if (ratio < 0.5) {
        setHintMessage(t("hintMuchSmaller", "Indice : Ce pays est BEAUCOUP plus petit !"));
      } else {
        setHintMessage(t("hintCloseArea", "Indice : Leurs superficies sont relativement proches !"));
      }
    } else {
      const ratio = rightCountry.population / leftCountry.population;
      if (ratio > 2) {
        setHintMessage(t("hintMuchMorePop", "Indice : Ce pays compte BEAUCOUP plus d'habitants !"));
      } else if (ratio < 0.5) {
        setHintMessage(t("hintMuchLessPop", "Indice : Ce pays compte BEAUCOUP moins d'habitants !"));
      } else {
        setHintMessage(t("hintClosePop", "Indice : Leurs populations sont comparables !"));
      }
    }
  };

  if (!currentRound) return null;

  const { leftCountry, rightCountry, metric } = currentRound;
  const leftName = getLocalizedCountryName(leftCountry.code, leftCountry.name, language);
  const rightName = getLocalizedCountryName(rightCountry.code, rightCountry.name, language);
  const leftCapital = getLocalizedCapitalName(leftCountry.code, leftCountry.capital, language);
  const rightCapital = getLocalizedCapitalName(rightCountry.code, rightCountry.capital, language);
  const leftContinent = getLocalizedContinent(leftCountry.continent, language);
  const rightContinent = getLocalizedContinent(rightCountry.continent, language);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-1.5 sm:p-4 md:p-6 overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[98vh] sm:max-h-[94vh]">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-2.5 sm:px-6 py-2.5 bg-slate-800/90 border-b border-slate-700/80">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-base sm:text-xl shadow-md">
              ⚖️
            </div>
            <div className="min-w-0">
              <h2 className="text-xs xs:text-sm sm:text-lg md:text-xl font-black text-white tracking-wide truncate flex items-center gap-1.5">
                <span>{t("higherLowerTitle", "PLUS GRAND OU PLUS PETIT ?")}</span>
                <span className="hidden md:inline-block text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-bold">
                  {t("versus", "1v1")}
                </span>
              </h2>
              <p className="text-[10px] sm:text-xs text-amber-300/80 font-medium truncate">
                {metric === "area"
                  ? "📏 Mode Superficie (km²)"
                  : "👥 Mode Population (Habitants)"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Mode selector */}
            <div className="flex items-center bg-slate-950/80 p-0.5 sm:p-1 rounded-xl border border-slate-700 text-[10px] sm:text-xs font-semibold">
              <button
                onClick={() => setMetricMode("mixed")}
                className={`px-1.5 sm:px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  metricMode === "mixed" ? "bg-amber-500 text-slate-950 font-black shadow-sm" : "text-slate-400 hover:text-white"
                }`}
              >
                {t("mixed", "Mixte")}
              </button>
              <button
                onClick={() => setMetricMode("area")}
                className={`px-1.5 sm:px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  metricMode === "area" ? "bg-amber-500 text-slate-950 font-black shadow-sm" : "text-slate-400 hover:text-white"
                }`}
              >
                {t("area", "Superficie")}
              </button>
              <button
                onClick={() => setMetricMode("population")}
                className={`px-1.5 sm:px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  metricMode === "population" ? "bg-amber-500 text-slate-950 font-black shadow-sm" : "text-slate-400 hover:text-white"
                }`}
              >
                {t("population", "Population")}
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
              aria-label={t("close", "Fermer")}
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
        </div>

        {/* Score and Streak Ticker */}
        <div className="px-2.5 sm:px-6 py-1.5 sm:py-2 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-slate-800 flex items-center justify-between text-[11px] sm:text-sm">
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-1 font-black text-amber-400 bg-amber-500/10 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg border border-amber-500/20">
              <Flame className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${streak > 0 ? "animate-bounce text-orange-500" : ""}`} />
              <span>{t("streak", "SÉRIE")} : {streak}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-400 font-medium">
              <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500" />
              <span>{t("record", "Record")} : {bestStreak}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-1 text-amber-300 font-bold">
              <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              <span>+{coinsEarned}</span>
            </div>
            <div className="flex items-center gap-1 text-cyan-300 font-bold">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-400" />
              <span>+{xpEarned} XP</span>
            </div>
          </div>
        </div>

        {/* Main Game Arena: Perfectly Framed on Phones & Tablets */}
        {!isGameOver ? (
          <div className="p-2 sm:p-4 md:p-6 flex-1 flex flex-col justify-between overflow-y-auto">
            {hintMessage && (
              <div className="mb-2 p-2 sm:p-2.5 bg-cyan-950/70 border border-cyan-500/40 rounded-xl text-cyan-200 text-xs sm:text-sm text-center animate-fadeIn">
                {hintMessage}
              </div>
            )}

            {/* Duel Grid - 2 Side-by-Side Cards on Mobile and Desktop */}
            <div className="grid grid-cols-2 gap-2 sm:gap-4 md:gap-6 relative items-stretch">
              {/* VS Badge in Center */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-slate-950 border-2 border-amber-500 flex items-center justify-center text-amber-400 font-black text-[10px] sm:text-xs shadow-2xl">
                VS
              </div>

              {/* LEFT CARD (Reference Country - Value is known) */}
              <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-2 sm:p-4 flex flex-col items-center text-center shadow-lg relative overflow-hidden">
                <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 z-10 text-[9px] sm:text-xs bg-slate-900/90 text-slate-300 px-1.5 sm:px-2 py-0.5 rounded-full border border-slate-700 max-w-[85%] truncate">
                  {leftContinent}
                </div>

                {/* Satin 3D Flag */}
                <div className="w-full h-20 xs:h-24 sm:h-36 md:h-40 my-1 rounded-xl overflow-hidden shadow-inner flex items-center justify-center bg-slate-950/40">
                  <Flag3D
                    countryCode={leftCountry.code}
                    aspectRatio="auto"
                    hideBadge={true}
                    interactive={false}
                    className="w-full h-full"
                  />
                </div>

                <h3 className="text-xs xs:text-sm sm:text-lg md:text-xl font-black text-white mb-0.5 truncate max-w-full px-1">
                  {leftName}
                </h3>
                <p className="text-[10px] sm:text-xs text-slate-400 mb-1.5 sm:mb-2 truncate max-w-full">
                  {t("capitals", "Capitale")} : <span className="text-slate-200 font-semibold">{leftCapital}</span>
                </p>

                <div className="w-full bg-slate-900/95 rounded-xl p-2 sm:p-3 border border-slate-700/60 mt-auto">
                  <span className="text-[9px] sm:text-[11px] uppercase text-slate-400 font-semibold block mb-0.5">
                    {metric === "area" ? t("totalArea", "Superficie") : t("estimatedPopulation", "Population")}
                  </span>
                  <div className="text-xs xs:text-sm sm:text-xl md:text-2xl font-black text-amber-400 font-mono">
                    {metric === "area"
                      ? `${leftCountry.area.toLocaleString()} km²`
                      : `~${leftCountry.population} ${t("millionHabitants", "M")}`}
                  </div>
                </div>
              </div>

              {/* RIGHT CARD (Challenge Country - User must guess) */}
              <div
                className={`bg-slate-800/80 border rounded-2xl p-2 sm:p-4 flex flex-col items-center text-center shadow-lg relative overflow-hidden transition-all duration-300 ${
                  isRevealed
                    ? isCorrect
                      ? "border-emerald-500 bg-emerald-950/30 ring-2 ring-emerald-500/50"
                      : "border-rose-500 bg-rose-950/30 ring-2 ring-rose-500/50"
                    : "border-amber-500/50"
                }`}
              >
                <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 z-10 text-[9px] sm:text-xs bg-slate-900/90 text-slate-300 px-1.5 sm:px-2 py-0.5 rounded-full border border-slate-700 max-w-[85%] truncate">
                  {rightContinent}
                </div>

                {/* Satin 3D Flag */}
                <div className="w-full h-20 xs:h-24 sm:h-36 md:h-40 my-1 rounded-xl overflow-hidden shadow-inner flex items-center justify-center bg-slate-950/40">
                  <Flag3D
                    countryCode={rightCountry.code}
                    aspectRatio="auto"
                    hideBadge={true}
                    interactive={false}
                    className="w-full h-full"
                  />
                </div>

                <h3 className="text-xs xs:text-sm sm:text-lg md:text-xl font-black text-white mb-0.5 truncate max-w-full px-1">
                  {rightName}
                </h3>
                <p className="text-[10px] sm:text-xs text-slate-400 mb-1.5 sm:mb-2 truncate max-w-full">
                  {t("capitals", "Capitale")} : <span className="text-slate-200 font-semibold">{rightCapital}</span>
                </p>

                {/* Revealed Result or Mystery Box */}
                {!isRevealed ? (
                  <div className="w-full bg-slate-900/95 rounded-xl p-2 sm:p-3 border border-dashed border-amber-500/50 mt-auto flex flex-col items-center justify-center animate-pulse">
                    <span className="text-[9px] sm:text-[11px] uppercase text-amber-300 font-bold block mb-0.5">
                      {metric === "area" ? "Superficie à deviner" : "Population à deviner"}
                    </span>
                    <div className="text-xs xs:text-sm sm:text-xl md:text-2xl font-black text-amber-400 font-mono">
                      ? {metric === "area" ? "km²" : "M"}
                    </div>
                  </div>
                ) : (
                  <div className="w-full bg-slate-900/95 rounded-xl p-2 sm:p-3 border border-slate-700/60 mt-auto animate-fadeIn">
                    <span className="text-[9px] sm:text-[11px] uppercase text-slate-300 font-bold block mb-0.5">
                      {isCorrect ? `✅ ${t("correctAnswer", "EXACT !")}` : `❌ ${t("incorrect", "INCORRECT !")}`}
                    </span>
                    <div
                      className={`text-xs xs:text-sm sm:text-xl md:text-2xl font-black font-mono ${
                        isCorrect ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {metric === "area"
                        ? `${rightCountry.area.toLocaleString()} km²`
                        : `~${rightCountry.population} ${t("millionHabitants", "M")}`}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Action Section: High-Visibility Touch Controls */}
            {!isRevealed ? (
              <div className="mt-2.5 sm:mt-4 w-full flex flex-col gap-2">
                <div className="text-center text-[10px] sm:text-xs font-semibold text-slate-300">
                  {metric === "area"
                    ? `La superficie de ${rightName} est-elle PLUS GRANDE ou PLUS PETITE que celle de ${leftName} ?`
                    : `La population de ${rightName} est-elle PLUS GRANDE ou PLUS PETITE que celle de ${leftName} ?`}
                </div>

                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <button
                    onClick={() => handleGuess("higher")}
                    className="py-3 sm:py-3.5 px-3 bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 hover:to-green-400 active:scale-95 text-white font-black text-xs xs:text-sm sm:text-base rounded-xl shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5 stroke-[3]" />
                    <span>{metric === "area" ? t("largerArea", "PLUS GRANDE ▲") : t("morePopulated", "PLUS PEUPLÉE ▲")}</span>
                  </button>

                  <button
                    onClick={() => handleGuess("lower")}
                    className="py-3 sm:py-3.5 px-3 bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 active:scale-95 text-white font-black text-xs xs:text-sm sm:text-base rounded-xl shadow-lg shadow-rose-950/50 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4 sm:w-5 sm:h-5 stroke-[3]" />
                    <span>{metric === "area" ? t("smallerArea", "PLUS PETITE ▼") : t("lessPopulated", "MOINS PEUPLÉE ▼")}</span>
                  </button>
                </div>

                {!hintUsed && (
                  <button
                    onClick={handleUseHint}
                    className="text-[11px] sm:text-xs text-slate-400 hover:text-amber-300 flex items-center justify-center gap-1 py-1 transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{t("needHint", "Besoin d'un indice ? (15 pièces)")}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-2.5 sm:mt-4 text-center py-2 text-xs sm:text-sm font-bold text-slate-300 flex items-center justify-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span>Chargement du pays suivant...</span>
              </div>
            )}
          </div>
        ) : (
          /* Game Over Summary */
          <div className="p-4 sm:p-6 md:p-8 flex-1 flex flex-col items-center justify-center text-center animate-fadeIn overflow-y-auto">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center text-3xl sm:text-4xl shadow-2xl mb-3 sm:mb-4">
              💥
            </div>

            <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-white mb-1.5 sm:mb-2">
              {t("gameOver", "FIN DE PARTIE !")}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-md mb-4 sm:mb-6">
              {t("finalStreakMsg", "Belle tentative ! Tu as accumulé une série de")} <strong className="text-amber-400">{streak}</strong> {t("consecutiveWins", "victoires consécutives.")}
            </p>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 w-full max-w-md mb-4 sm:mb-6">
              <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-2.5 sm:p-3">
                <span className="text-[10px] sm:text-xs text-slate-400 block">{t("finalStreak", "Série Finale")}</span>
                <span className="text-lg sm:text-2xl font-black text-amber-400">{streak}</span>
              </div>
              <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-2.5 sm:p-3">
                <span className="text-[10px] sm:text-xs text-slate-400 block">{t("coins", "Pièces")}</span>
                <span className="text-lg sm:text-2xl font-black text-amber-300">+{coinsEarned}</span>
              </div>
              <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-2.5 sm:p-3">
                <span className="text-[10px] sm:text-xs text-slate-400 block">{t("xpEarned", "XP Gagné")}</span>
                <span className="text-lg sm:text-2xl font-black text-cyan-300">+{xpEarned}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={startNewGame}
                className="px-5 sm:px-6 py-2.5 sm:py-3.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 active:scale-95 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-900/30 flex items-center gap-2 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{t("replayRound", "REJOUER UNE MANCHE")}</span>
              </button>
              <button
                onClick={onClose}
                className="px-4 sm:px-5 py-2.5 sm:py-3.5 bg-slate-800 hover:bg-slate-700 text-white text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer"
              >
                {t("home", "Menu Principal")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
