import React, { useState, useEffect } from "react";
import {
  Flame,
  Sparkles,
  Coins,
  Star,
  Zap,
  CheckCircle2,
  Calendar,
  Gift,
  Trophy,
  X,
} from "lucide-react";
import {
  getDailyStreak,
  claimDailyReward,
  getTodayDateString,
  getStreakRewardDetails,
  DailyStreakData,
} from "../utils/streak";
import { sounds } from "../utils/sound";

interface DailyStreakModalProps {
  onClose: () => void;
  onRewardClaimed: (coins: number, stars: number, xp: number) => void;
}

export const DailyStreakModal: React.FC<DailyStreakModalProps> = ({
  onClose,
  onRewardClaimed,
}) => {
  const [streakData, setStreakData] = useState<DailyStreakData>(() => getDailyStreak());
  const [claimedReward, setClaimedReward] = useState<{
    coins: number;
    stars: number;
    xp: number;
  } | null>(null);

  const todayStr = getTodayDateString();
  const isClaimedToday = streakData.lastClaimDate === todayStr;
  const currentReward = getStreakRewardDetails(streakData.currentStreak);

  // 7-Day Streak Calendar Milestones
  const daysOfWeek = [
    { day: 1, label: "Jour 1", coins: 150, stars: 10, xp: 100, icon: "🔥" },
    { day: 2, label: "Jour 2", coins: 200, stars: 12, xp: 130, icon: "⚡" },
    { day: 3, label: "Jour 3", coins: 250, stars: 15, xp: 160, icon: "⭐" },
    { day: 4, label: "Jour 4", coins: 300, stars: 18, xp: 200, icon: "💎" },
    { day: 5, label: "Jour 5", coins: 380, stars: 22, xp: 250, icon: "🏆" },
    { day: 6, label: "Jour 6", coins: 450, stars: 25, xp: 300, icon: "👑" },
    { day: 7, label: "Jour 7+", coins: 600, stars: 35, xp: 450, icon: "🎁", isGrandPrize: true },
  ];

  const handleClaim = () => {
    sounds.playCelebration();
    const result = claimDailyReward();
    if (result && result.success) {
      setClaimedReward({
        coins: result.coins,
        stars: result.stars,
        xp: result.xp,
      });
      setStreakData(getDailyStreak());
      onRewardClaimed(result.coins, result.stars, result.xp);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-xl rounded-3xl bg-gradient-to-b from-[#0b1c44] via-[#081534] to-[#040b1e] border-2 border-amber-400/70 shadow-2xl p-4 sm:p-6 text-white text-center space-y-5">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 p-2 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Hero */}
        <div className="space-y-2 pt-2">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-300 text-slate-950 text-3xl sm:text-4xl shadow-xl shadow-orange-500/30 border-2 border-yellow-200 animate-pulse">
            🔥
          </div>

          <div>
            <div className="flex items-center justify-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              <span>Série de Connexion Quotidienne</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-white drop-shadow">
              {streakData.currentStreak} {streakData.currentStreak > 1 ? "Jours Consécutifs" : "Jour Consécutif"} !
            </h2>
            <p className="text-xs sm:text-sm text-sky-200 max-w-md mx-auto">
              Revenez chaque jour pour débloquer des pièces, étoiles et bonus XP exponentiels !
            </p>
          </div>
        </div>

        {/* 7-DAY REWARD CALENDAR */}
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {daysOfWeek.map((dayItem) => {
            const isCurrentDay = (streakData.currentStreak % 7 || 7) === dayItem.day;
            const isCompleted = streakData.currentStreak >= dayItem.day && (isClaimedToday || !isCurrentDay);
            const isUpcoming = dayItem.day > (streakData.currentStreak % 7 || 7);

            return (
              <div
                key={dayItem.day}
                className={`p-2 rounded-2xl border flex flex-col items-center justify-between text-center transition-all ${
                  isCurrentDay
                    ? "bg-gradient-to-b from-amber-500/30 to-orange-600/30 border-amber-300 shadow-lg scale-105 ring-2 ring-amber-400"
                    : isCompleted
                    ? "bg-slate-900/80 border-emerald-500/40 opacity-90"
                    : "bg-slate-950/60 border-slate-800 opacity-60"
                }`}
              >
                <span className="text-[10px] font-black uppercase text-slate-300">{dayItem.label}</span>
                <span className="text-xl my-1">{dayItem.icon}</span>
                
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black text-amber-300 font-mono-stat block">
                    +{dayItem.coins}🪙
                  </span>
                  <span className="text-[9px] font-bold text-sky-300 font-mono-stat block">
                    +{dayItem.stars}⭐
                  </span>
                </div>

                {isCompleted && (
                  <div className="mt-1 flex items-center justify-center text-emerald-400 text-[10px] font-bold">
                    <CheckCircle2 className="w-3 h-3 inline" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* CLAIM BUTTON & FEEDBACK */}
        <div className="pt-2">
          {!isClaimedToday ? (
            <button
              type="button"
              onClick={handleClaim}
              className="w-full py-3.5 sm:py-4 px-6 rounded-2xl game-btn-3d-yellow text-slate-950 font-black text-sm uppercase tracking-wider shadow-2xl flex items-center justify-center gap-2 cursor-pointer transition hover:scale-[1.02] active:scale-95 border-2 border-yellow-200"
            >
              <Gift className="w-5 h-5 text-slate-950" />
              <span>
                Réclamer le Bonus du Jour ({currentReward.coins} 🪙 • {currentReward.stars} ⭐ • {currentReward.xp} XP)
              </span>
            </button>
          ) : (
            <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>Bonus quotidien déjà récupéré ! Revenez demain pour le jour suivant 🔥</span>
            </div>
          )}

          {claimedReward && (
            <div className="mt-3 p-3 rounded-2xl bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-bold animate-fadeIn">
              🎉 Félicitations ! +{claimedReward.coins} Pièces, +{claimedReward.stars} Étoiles et +{claimedReward.xp} XP crédités !
            </div>
          )}
        </div>

        {/* Stats footer */}
        <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
          <div className="p-2.5 rounded-2xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Plus Longue Série</span>
            <span className="font-black text-amber-300 font-mono-stat">{streakData.longestStreak} jours consécutifs</span>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-950/70 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Jours Joués</span>
            <span className="font-black text-sky-200 font-mono-stat">{streakData.totalDaysPlayed} jours</span>
          </div>
        </div>

      </div>
    </div>
  );
};
