import React, { useEffect, useState } from "react";
import { PlayerScoreState, UserAccount, Team2v2MatchState, QuestionCategory } from "../types";
import { addMatchResult, calculateLevel, saveUser } from "../utils/storage";
import { sounds } from "../utils/sound";
import { useTranslation } from "../utils/i18n";
import confetti from "canvas-confetti";
import {
  Trophy,
  Award,
  Flame,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Sparkles,
  Share2,
  Check,
  ShieldCheck,
  Globe,
  Shield,
  Users,
  Zap,
  Coins,
  Star,
  Crown,
} from "lucide-react";

interface RoundSummaryProps {
  user: UserAccount;
  category?: QuestionCategory;
  playerScore: PlayerScoreState;
  opponentScore: PlayerScoreState;
  answersHistory: any[];
  teamMatchState?: Team2v2MatchState | null;
  currentLevel?: number;
  onNextLevel?: () => void;
  onPlayAgain: () => void;
  onGoHome: () => void;
  onUpdateUser: (updated: UserAccount) => void;
}

export const RoundSummary: React.FC<RoundSummaryProps> = ({
  user,
  category,
  playerScore,
  opponentScore,
  answersHistory,
  teamMatchState,
  currentLevel = 1,
  onNextLevel,
  onPlayAgain,
  onGoHome,
  onUpdateUser,
}) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const [gradeAscensionData, setGradeAscensionData] = useState<{
    isAscension: boolean;
    categoryName: string;
    oldGrade: number;
    newGrade: number;
    maxLevels: number;
  } | null>(null);
  const [xpData, setXpData] = useState<{
    xpGained: number;
    coinsGained: number;
    starsGained: number;
    leveledUp: boolean;
  } | null>(null);

  const is2v2 = !!teamMatchState;

  const blueTotal = teamMatchState ? teamMatchState.teamBlue.totalScore : playerScore.score;
  const redTotal = teamMatchState ? teamMatchState.teamRed.totalScore : opponentScore.score;

  const isWinner = blueTotal >= redTotal;
  const isDraw = blueTotal === redTotal;
  const correctCount = answersHistory.filter((a) => a.isCorrect).length;
  const totalCount = answersHistory.length;
  const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  // Find MVP in 2v2
  let mvpPlayer = playerScore;
  if (teamMatchState) {
    const allPlayers = [
      ...teamMatchState.teamBlue.players,
      ...teamMatchState.teamRed.players,
    ];
    allPlayers.sort((a, b) => b.score - a.score);
    if (allPlayers[0]) {
      mvpPlayer = {
        id: allPlayers[0].id,
        pseudo: allPlayers[0].pseudo,
        avatar: allPlayers[0].avatar,
        title: allPlayers[0].title,
        score: allPlayers[0].score,
        combo: allPlayers[0].combo,
        highestCombo: allPlayers[0].highestCombo,
        country: allPlayers[0].country,
        team: allPlayers[0].team,
      };
    }
  }

  useEffect(() => {
    // Play sound and trigger confetti on victory
    if (isWinner) {
      sounds.playVictory();
      try {
        confetti({
          particleCount: 150,
          spread: 85,
          origin: { y: 0.6 },
          colors: ["#f59e0b", "#fbbf24", "#10b981", "#38bdf8", "#ec4899"],
        });
      } catch {}
    } else {
      sounds.playWrong();
    }

    // Calculate match rewards
    const result = addMatchResult(
      user,
      playerScore.score,
      correctCount,
      totalCount,
      isWinner && !isDraw,
      playerScore.highestCombo
    );

    const bonus2v2 = is2v2 ? 150 : 0;
    const finalXpGained = result.xpGained + bonus2v2;
    const earnedCoins = isWinner && !isDraw ? 80 : 30;
    const earnedStars = isWinner && !isDraw ? 5 : 2;

    setXpData({
      xpGained: finalXpGained,
      coinsGained: earnedCoins,
      starsGained: earnedStars,
      leveledUp: result.leveledUp,
    });

    const targetCat = category || "flags";
    const maxLevelForCat = targetCat === "flags" || targetCat === "capitals" ? 40 : (targetCat === "history" || targetCat === "discoveries" ? 24 : 20);

    const existingLevels = user.categoryLevels || {
      flags: 1,
      capitals: 1,
      discoveries: 1,
      history: 1,
      rivers_mountains: 1,
      culture_generale: 1,
      empires: 1,
      surface_population: 1,
    };

    const existingGrades = user.categoryGrades || {
      flags: 1,
      capitals: 1,
      discoveries: 1,
      history: 1,
      rivers_mountains: 1,
      culture_generale: 1,
      empires: 1,
      surface_population: 1,
    };

    const currentGrade = existingGrades[targetCat] || 1;
    const isCompletedFinalLevel = currentLevel >= maxLevelForCat;

    let nextGrade = currentGrade;
    let nextLevelToPlay = currentLevel + 1;
    let gradeBonusCoins = 0;
    let gradeBonusStars = 0;
    let gradeBonusXp = 0;

    const updatedCategoryLevels = { ...existingLevels };
    const updatedCategoryGrades = { ...existingGrades };

    if (isCompletedFinalLevel) {
      // 🌟 Ascend to Next Grade (e.g. Histoire Grade 1 -> Histoire Grade 2)!
      nextGrade = currentGrade + 1;
      nextLevelToPlay = 1;
      gradeBonusCoins = 500;
      gradeBonusStars = 25;
      gradeBonusXp = 1000;

      updatedCategoryGrades[targetCat] = nextGrade;
      updatedCategoryLevels[targetCat] = 1; // Restart at level 1 of the new grade
    } else {
      // Unlock next sequential level (Level 1 -> unlocks Level 2 -> unlocks Level 3...)
      const newCatLevel = Math.max(existingLevels[targetCat] || 1, currentLevel + 1);
      updatedCategoryLevels[targetCat] = newCatLevel;
      nextLevelToPlay = currentLevel + 1;
    }

    setGradeAscensionData(
      isCompletedFinalLevel
        ? {
            isAscension: true,
            categoryName: targetCat === "flags" ? "Drapeaux" : targetCat === "capitals" ? "Capitales" : targetCat === "history" ? "Histoire du Monde" : targetCat === "discoveries" ? "Découvertes" : targetCat === "empires" ? "Grands Empires" : "Campagne",
            oldGrade: currentGrade,
            newGrade: nextGrade,
            maxLevels: maxLevelForCat,
          }
        : null
    );

    const finalCoinsGained = earnedCoins + gradeBonusCoins;
    const finalStarsGained = earnedStars + gradeBonusStars;
    const finalTotalXpGained = finalXpGained + gradeBonusXp;

    setXpData({
      xpGained: finalTotalXpGained,
      coinsGained: finalCoinsGained,
      starsGained: finalStarsGained,
      leveledUp: result.leveledUp,
    });

    const updatedUser = {
      ...result.updatedUser,
      xp: result.updatedUser.xp + bonus2v2 + gradeBonusXp,
      coins: (user.coins || 750) + finalCoinsGained,
      stars: (user.stars || 145) + finalStarsGained,
      categoryLevels: updatedCategoryLevels,
      categoryGrades: updatedCategoryGrades,
    };

    saveUser(updatedUser);
    onUpdateUser(updatedUser);

    // Automatically submit score to leaderboard
    fetch("/api/leaderboard/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pseudo: user.pseudo,
        avatar: user.avatar,
        title: user.title,
        xpEarned: finalXpGained,
        won: isWinner && !isDraw,
        accuracy,
        country: user.country,
      }),
    }).catch(() => {});
  }, []);

  const handleShare = () => {
    const modeStr = is2v2 ? "en Bataille 2v2 d'Équipe" : "en Duel";
    const text = `🏆 J'ai marqué ${playerScore.score.toLocaleString()} pts ${modeStr} sur SoykGames Quiz ! Viens me défier !`;
    if (navigator.share) {
      navigator.share({ title: "SoykGames Quiz des Pays", text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      setCopied(true);
      sounds.playClick();
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const { level, currentXp, nextLevelXp, progress } = calculateLevel(
    user.xp + (xpData?.xpGained || 0)
  );

  return (
    <div className="w-full text-slate-100 flex flex-col items-center pb-16 px-3 sm:px-6 pt-3 animate-fadeIn">
      <div className="w-full max-w-3xl mx-auto space-y-4 sm:space-y-5">
        
        {/* 1. TOP VICTORY / RESULTS 3D BANNER */}
        <div
          className={`relative rounded-3xl p-5 sm:p-7 text-center overflow-hidden border-2 shadow-2xl transition ${
            isWinner
              ? "bg-gradient-to-b from-[#1c479e] via-[#13347c] to-[#0a1e4c] border-amber-400/80 shadow-[0_10px_30px_-5px_rgba(245,158,11,0.3)]"
              : "bg-gradient-to-b from-[#18397a] via-[#102758] to-[#081536] border-blue-400/50 shadow-xl"
          }`}
        >
          {/* Background Glow */}
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-32 bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />

          {/* Trophy / Emblem Icon */}
          <div className="relative inline-block mb-3">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl game-btn-3d-yellow flex items-center justify-center text-3xl sm:text-4xl shadow-xl mx-auto border-2 border-yellow-200">
              {isWinner ? "👑" : "⚔️"}
            </div>
            {isWinner && (
              <div className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-md animate-bounce">
                GAGNÉ !
              </div>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-heading uppercase drop-shadow-md">
            {is2v2
              ? isDraw
                ? "Égalité Parfaite !"
                : isWinner
                ? "Victoire Équipe Bleue !"
                : "Victoire Équipe Rouge"
              : isDraw
              ? "Match Nul !"
              : isWinner
              ? "Victoire Magistrale !"
              : "Bien Joué !"}
          </h1>

          <p className="text-xs sm:text-sm text-sky-200 mt-1.5 max-w-md mx-auto font-medium">
            {is2v2
              ? isWinner
                ? "Bravo ! Votre synergie d'équipe a fait la différence !"
                : "L'Équipe Rouge a été plus rapide. Rejouez pour prendre votre revanche !"
              : isWinner
              ? "Excellente maîtrise ! Vous avez remporté le duel haut la main."
              : "Belle tentative ! Continuez à explorer les pays pour surpasser vos rivaux."}
          </p>

          {/* USER SPECIFICATION: 3-STAR RATING SYSTEM */}
          {(() => {
            const starsCount = accuracy >= 85 ? 3 : accuracy >= 55 ? 2 : accuracy >= 20 ? 1 : 0;
            return (
              <div className="my-4 py-3 px-4 rounded-2xl bg-slate-950/70 border border-yellow-400/40 inline-flex flex-col items-center justify-center shadow-lg">
                <div className="flex items-center gap-3 sm:gap-4 my-1">
                  {[1, 2, 3].map((starIdx) => {
                    const isEarned = starIdx <= starsCount;
                    return (
                      <div
                        key={starIdx}
                        className={`transition-all duration-500 ${
                          isEarned
                            ? "scale-110 animate-star-pop"
                            : "opacity-25 grayscale scale-95"
                        }`}
                        style={{ animationDelay: `${starIdx * 180}ms` }}
                      >
                        <div
                          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl ${
                            isEarned
                              ? "bg-gradient-to-tr from-amber-500 via-yellow-400 to-yellow-200 border-2 border-yellow-100 shadow-xl shadow-amber-500/40 animate-star-glow"
                              : "bg-slate-900 border border-slate-700"
                          }`}
                        >
                          ⭐
                        </div>
                      </div>
                    );
                  })}
                </div>
                <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-yellow-300 mt-2">
                  {starsCount === 3
                    ? "⭐⭐⭐ Maîtrise Exceptionnelle (3/3 Étoiles)"
                    : starsCount === 2
                    ? "⭐⭐☆ Très Bon Score (2/3 Étoiles)"
                    : starsCount === 1
                    ? "⭐☆☆ Niveau Validé (1/3 Étoile)"
                    : "☆☆☆ Entraînez-vous à nouveau (0/3 Étoile)"}
                </span>
              </div>
            );
          })()}

          {/* REWARDS PILLS: COINS + STARS + XP */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-md mx-auto mt-4 pt-4 border-t border-blue-400/20">
            {/* Coins */}
            <div className="p-2.5 rounded-2xl bg-[#0b1c42] border border-amber-400/50 flex flex-col items-center">
              <span className="text-lg sm:text-xl">🪙</span>
              <span className="text-xs sm:text-sm font-black text-amber-300">
                +{xpData?.coinsGained ?? 80}
              </span>
              <span className="text-[9px] uppercase font-bold text-amber-400/80">Pièces</span>
            </div>

            {/* Stars */}
            <div className="p-2.5 rounded-2xl bg-[#0b1c42] border border-yellow-400/50 flex flex-col items-center">
              <span className="text-lg sm:text-xl">⭐</span>
              <span className="text-xs sm:text-sm font-black text-yellow-300">
                +{xpData?.starsGained ?? 5}
              </span>
              <span className="text-[9px] uppercase font-bold text-yellow-400/80">Étoiles</span>
            </div>

            {/* XP */}
            <div className="p-2.5 rounded-2xl bg-[#0b1c42] border border-sky-400/50 flex flex-col items-center">
              <span className="text-lg sm:text-xl">⚡</span>
              <span className="text-xs sm:text-sm font-black text-sky-300">
                +{xpData?.xpGained ?? 250}
              </span>
              <span className="text-[9px] uppercase font-bold text-sky-400/80">XP Savoir</span>
            </div>
          </div>

          {/* Level Up Notification */}
          {xpData?.leveledUp && (
            <div className="inline-flex items-center gap-2 mt-4 px-4 py-1.5 rounded-full game-btn-3d-yellow text-slate-950 font-black text-xs uppercase tracking-wider animate-bounce shadow-lg">
              <Sparkles className="w-4 h-4 fill-slate-950" />
              <span>Niveau Joueur Supérieur Débloqué : Rang {level} !</span>
            </div>
          )}

          {/* GRADE ASCENSION (e.g. Histoire Grade 1 -> Histoire Grade 2) */}
          {gradeAscensionData?.isAscension && (
            <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-amber-500/20 via-yellow-500/30 to-amber-500/20 border-2 border-amber-400 text-center animate-pulse shadow-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider shadow-md mb-2">
                👑 GRADE SUPÉRIEUR ATTEINT !
              </div>
              <h3 className="text-lg sm:text-xl font-black text-yellow-300 uppercase font-heading">
                {gradeAscensionData.categoryName} : GRADE {gradeAscensionData.newGrade} !
              </h3>
              <p className="text-xs text-sky-100 mt-1 max-w-sm mx-auto font-medium">
                Félicitations ! Vous avez terminé les {gradeAscensionData.maxLevels} niveaux. Vous passez officiellement au <strong>Grade {gradeAscensionData.newGrade}</strong> avec un bonus de <strong>+500 🪙</strong> et <strong>+25 ⭐</strong> !
              </p>
            </div>
          )}
        </div>

        {/* 1.5. TOP QUICK ACTION BUTTONS (Instantly accessible without scrolling) */}
        <div className="space-y-2.5 p-3 sm:p-4 rounded-3xl bg-[#0f2354]/90 border border-blue-400/30 shadow-xl">
          {onNextLevel && isWinner && (
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onNextLevel();
              }}
              className="w-full py-3.5 sm:py-4 rounded-2xl game-btn-3d-green text-white font-black text-sm sm:text-base uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2.5 shadow-2xl hover:scale-102 active:scale-95"
            >
              <Crown className="w-5 h-5 text-amber-300" />
              <span>
                {gradeAscensionData?.isAscension
                  ? `Commencer ${gradeAscensionData.categoryName} Grade ${gradeAscensionData.newGrade} (Niveau 1) 🚀`
                  : `Passer au Niveau ${currentLevel + 1} 🚀`}
              </span>
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5">
            {/* Rejouer même niveau */}
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onPlayAgain();
              }}
              className="py-3 sm:py-3.5 rounded-2xl game-btn-3d-yellow text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shadow-xl hover:scale-105 active:scale-95"
            >
              <RefreshCw className="w-4 h-4 stroke-[3]" />
              <span>Rejouer Niveau {currentLevel}</span>
            </button>

            {/* Menu Principal */}
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onGoHome();
              }}
              className="py-3 sm:py-3.5 rounded-2xl bg-[#142858] hover:bg-[#1b3678] border-2 border-blue-400/50 text-white font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shadow-lg active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 text-sky-200" />
              <span>Menu Principal</span>
            </button>

            {/* Partager */}
            <button
              type="button"
              onClick={handleShare}
              className="py-3 sm:py-3.5 rounded-2xl game-btn-3d-cyan text-white font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shadow-lg active:scale-95"
            >
              {copied ? <Check className="w-4 h-4 text-white" /> : <Share2 className="w-4 h-4" />}
              <span>{copied ? "Lien Copié !" : "Partager Score"}</span>
            </button>
          </div>
        </div>

        {/* 2. MATCH RESULTS: 1v1 or 2v2 PODIUM */}
        {is2v2 && teamMatchState ? (
          /* 2v2 TEAMS DISPLAY */
          <div className="space-y-3">
            {/* MVP Header */}
            <div className="p-3 rounded-2xl bg-[#143274] border border-amber-400/60 flex items-center justify-between shadow-md">
              <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                <Crown className="w-4 h-4 text-amber-400" />
                <span>MVP DU MATCH :</span>
                <span className="text-white font-extrabold">{mvpPlayer.pseudo}</span>
              </div>
              <span className="text-xs font-black text-amber-300">
                {mvpPlayer.score.toLocaleString()} pts
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Équipe Bleue */}
              <div className="p-4 rounded-3xl game-blue-bar space-y-2.5 text-left">
                <div className="flex items-center justify-between border-b border-blue-400/30 pb-2">
                  <span className="font-black text-xs text-sky-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-sky-400" /> Équipe Bleue (Votre Duo)
                  </span>
                  <span className="font-black text-sm text-sky-300 font-mono">
                    {teamMatchState.teamBlue.totalScore.toLocaleString()} pts
                  </span>
                </div>

                <div className="space-y-2">
                  {teamMatchState.teamBlue.players.map((p, idx) => (
                    <div
                      key={p.id || idx}
                      className="p-2 rounded-2xl bg-slate-950/60 border border-blue-400/30 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{p.avatar}</span>
                        <div>
                          <div className="flex items-center gap-1">
                            <span className="font-black text-xs text-white">{p.pseudo}</span>
                            {p.id === user.id && (
                              <span className="text-[9px] font-black px-1.5 rounded bg-blue-500 text-slate-950">
                                VOUS
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-sky-300">{p.country}</span>
                        </div>
                      </div>
                      <span className="font-black text-xs text-amber-300 font-mono">
                        {p.score.toLocaleString()} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Équipe Rouge */}
              <div className="p-4 rounded-3xl bg-gradient-to-b from-[#3a152e] via-[#240d1e] to-[#140611] border-2 border-rose-400/50 shadow-xl space-y-2.5 text-left">
                <div className="flex items-center justify-between border-b border-rose-400/30 pb-2">
                  <span className="font-black text-xs text-rose-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-rose-400" /> Équipe Rouge (Rivals)
                  </span>
                  <span className="font-black text-sm text-rose-300 font-mono">
                    {teamMatchState.teamRed.totalScore.toLocaleString()} pts
                  </span>
                </div>

                <div className="space-y-2">
                  {teamMatchState.teamRed.players.map((p, idx) => (
                    <div
                      key={p.id || idx}
                      className="p-2 rounded-2xl bg-slate-950/60 border border-rose-400/30 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{p.avatar}</span>
                        <div>
                          <span className="font-black text-xs text-white">{p.pseudo}</span>
                          <span className="text-[10px] text-rose-300 block">{p.country}</span>
                        </div>
                      </div>
                      <span className="font-black text-xs text-rose-300 font-mono">
                        {p.score.toLocaleString()} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* 1v1 LARGE PODIUM BARS */
          <div className="grid grid-cols-2 gap-3">
            {/* Player Card */}
            <div className="p-4 rounded-3xl game-blue-bar border-2 border-amber-400/70 text-center space-y-1.5 relative overflow-hidden">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/25 border border-amber-400/50 flex items-center justify-center text-3xl mx-auto shadow-inner">
                {playerScore.avatar}
              </div>
              <h3 className="font-black text-xs sm:text-sm text-white truncate uppercase">
                {playerScore.pseudo} (Vous)
              </h3>
              <p className="text-lg sm:text-2xl font-black text-amber-300 font-mono">
                {playerScore.score.toLocaleString()} pts
              </p>
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black">
                <CheckCircle2 className="w-3 h-3" />
                <span>{correctCount}/{totalCount} ({accuracy}%)</span>
              </div>
            </div>

            {/* Opponent Card */}
            <div className="p-4 rounded-3xl game-blue-bar text-center space-y-1.5 relative overflow-hidden">
              <div className="w-12 h-12 rounded-2xl bg-slate-950/60 border border-blue-400/40 flex items-center justify-center text-3xl mx-auto shadow-inner">
                {opponentScore.avatar}
              </div>
              <h3 className="font-black text-xs sm:text-sm text-slate-300 truncate uppercase">
                {opponentScore.pseudo}
              </h3>
              <p className="text-lg sm:text-2xl font-black text-sky-200 font-mono">
                {opponentScore.score.toLocaleString()} pts
              </p>
              <span className="text-[10px] text-sky-300/80 font-bold block">
                Adversaire
              </span>
            </div>
          </div>
        )}

        {/* 3. XP PROGRESSION BAR */}
        <div className="p-4 rounded-3xl game-blue-bar space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <h3 className="font-black text-xs sm:text-sm text-white uppercase tracking-wider">
                Niveau & Progression
              </h3>
            </div>
            <span className="text-xs font-black text-amber-300">
              Niveau {level} ({user.title})
            </span>
          </div>

          <div className="w-full bg-slate-950/90 h-3.5 rounded-full overflow-hidden p-0.5 border border-blue-400/30">
            <div
              className="bg-gradient-to-r from-amber-400 to-yellow-300 h-full rounded-full transition-all duration-700 shadow-md"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-sky-200 font-medium">
            <span>Points Savoir : {currentXp} XP</span>
            <span>Objectif Niveau {level + 1} : {nextLevelXp} XP</span>
          </div>
        </div>

        {/* 4. QUESTION REVIEW & HISTORICAL FACTS */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-amber-400" />
              <span>Correction & Savoirs Vérifiés</span>
            </h3>
            <span className="text-[11px] text-sky-300 font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-400" /> Données Google
            </span>
          </div>

          <div className="space-y-2.5">
            {answersHistory.map((item, idx) => (
              <div
                key={idx}
                className={`p-3.5 sm:p-4 rounded-3xl game-blue-bar border transition ${
                  item.isCorrect ? "border-emerald-400/50" : "border-rose-400/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    {item.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                    <span className="text-[10px] font-black uppercase tracking-wider text-sky-300">
                      Question {idx + 1}
                    </span>
                  </div>
                  {item.flagEmoji && <span className="text-xl">{item.flagEmoji}</span>}
                </div>

                <h4 className="font-extrabold text-xs sm:text-sm text-white mb-2 leading-snug">
                  {item.question}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-2.5">
                  <div className="p-2 rounded-2xl bg-slate-950/70 border border-blue-400/20">
                    <span className="text-sky-300 block text-[9px] uppercase font-black">
                      Votre réponse :
                    </span>
                    <span
                      className={
                        item.isCorrect
                          ? "font-black text-emerald-300 text-xs"
                          : "font-black text-rose-300 text-xs"
                      }
                    >
                      {item.userIndex >= 0 ? item.options[item.userIndex] : "Temps écoulé"}
                    </span>
                  </div>

                  <div className="p-2 rounded-2xl bg-slate-950/70 border border-blue-400/20">
                    <span className="text-sky-300 block text-[9px] uppercase font-black">
                      Bonne réponse :
                    </span>
                    <span className="font-black text-emerald-300 text-xs">
                      {item.options[item.correctIndex]}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-sky-100 bg-[#09173c]/80 p-2.5 rounded-2xl border border-blue-400/30 leading-relaxed font-medium">
                  <strong className="text-amber-300">Le Saviez-Vous ? :</strong> {item.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 5. 3D ACTION BUTTONS (Passer au Niveau Suivant, Rejouer, Partager, Accueil) */}
        <div className="space-y-2.5 pt-2">
          {onNextLevel && (
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onNextLevel();
              }}
              className="w-full py-4 rounded-2xl game-btn-3d-green text-white font-black text-sm sm:text-base uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2.5 shadow-2xl hover:scale-102 active:scale-95 animate-pulse"
            >
              <Crown className="w-5 h-5 text-amber-300" />
              <span>
                {gradeAscensionData?.isAscension
                  ? `Commencer ${gradeAscensionData.categoryName} Grade ${gradeAscensionData.newGrade} (Niveau 1) 🚀`
                  : `Passer au Niveau ${currentLevel + 1} 🚀`}
              </span>
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {/* Menu Principal */}
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onGoHome();
              }}
              className="py-3.5 rounded-2xl bg-[#142858] hover:bg-[#1b3678] border-2 border-blue-400/50 text-white font-black text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shadow-lg active:scale-95"
            >
              <ArrowLeft className="w-4 h-4 text-sky-200" />
              <span>Menu Niveaux</span>
            </button>

            {/* Partager */}
            <button
              type="button"
              onClick={handleShare}
              className="py-3.5 rounded-2xl game-btn-3d-cyan text-white font-black text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shadow-lg active:scale-95"
            >
              {copied ? <Check className="w-4 h-4 text-white" /> : <Share2 className="w-4 h-4" />}
              <span>{copied ? "Lien Copié !" : "Partager Score"}</span>
            </button>

            {/* Rejouer même niveau in 3D Green */}
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onPlayAgain();
              }}
              className="py-3.5 rounded-2xl game-btn-3d-green text-white font-black text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shadow-xl hover:scale-105 active:scale-95"
            >
              <RefreshCw className="w-4 h-4 stroke-[3]" />
              <span>Rejouer Niveau {currentLevel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
