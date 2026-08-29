import React, { useState } from "react";
import { UserAccount } from "../types";
import { saveUser } from "../utils/storage";
import { sounds } from "../utils/sound";
import { X, Sparkles, Coins, Star, Award, Gift, Zap } from "lucide-react";

interface SpinWheelModalProps {
  user: UserAccount;
  onClose: () => void;
  onUserUpdate: (updatedUser: UserAccount) => void;
}

interface WheelSegment {
  label: string;
  sublabel: string;
  type: "coins" | "stars" | "xp" | "jackpot";
  amount: number;
  color: string;
  textColor: string;
  icon: string;
}

const SEGMENTS: WheelSegment[] = [
  { label: "+100 🪙", sublabel: "Pièces d'Or", type: "coins", amount: 100, color: "#1d4ed8", textColor: "#ffffff", icon: "🪙" },
  { label: "+10 ⭐", sublabel: "Étoiles", type: "stars", amount: 10, color: "#0284c7", textColor: "#ffffff", icon: "⭐" },
  { label: "+250 🪙", sublabel: "Grand Sac", type: "coins", amount: 250, color: "#0369a1", textColor: "#ffffff", icon: "💰" },
  { label: "+300 XP", sublabel: "Bonus Savoir", type: "xp", amount: 300, color: "#2563eb", textColor: "#ffffff", icon: "⚡" },
  { label: "+50 🪙", sublabel: "Pièces", type: "coins", amount: 50, color: "#0ea5e9", textColor: "#ffffff", icon: "🪙" },
  { label: "+25 ⭐", sublabel: "Étoiles d'Or", type: "stars", amount: 25, color: "#38bdf8", textColor: "#082f49", icon: "🌟" },
  { label: "+500 🪙", sublabel: "JACKPOT !", type: "jackpot", amount: 500, color: "#1e40af", textColor: "#ffffff", icon: "👑" },
  { label: "+150 🪙", sublabel: "Coffre Chance", type: "coins", amount: 150, color: "#06b6d4", textColor: "#083344", icon: "🎁" },
];

export const SpinWheelModal: React.FC<SpinWheelModalProps> = ({
  user,
  onClose,
  onUserUpdate,
}) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonReward, setWonReward] = useState<WheelSegment | null>(null);
  const [canSpinFree, setCanSpinFree] = useState(true);

  const numSegments = SEGMENTS.length;
  const degreesPerSegment = 360 / numSegments;

  const handleSpin = () => {
    if (isSpinning) return;

    sounds.playClick();
    setIsSpinning(true);
    setWonReward(null);

    // Pick random segment
    const targetIndex = Math.floor(Math.random() * numSegments);
    const extraSpins = 5 + Math.floor(Math.random() * 3); // 5 to 7 full rotations
    const targetDegree = 360 * extraSpins + (numSegments - targetIndex) * degreesPerSegment - degreesPerSegment / 2;

    const newRotation = rotation + targetDegree;
    setRotation(newRotation);

    setTimeout(() => {
      setIsSpinning(false);
      const reward = SEGMENTS[targetIndex];
      setWonReward(reward);
      sounds.playWin();

      // Apply reward
      let newCoins = user.coins || 0;
      let newStars = user.stars || 0;
      let newXp = user.xp || 0;

      if (reward.type === "coins" || reward.type === "jackpot") {
        newCoins += reward.amount;
      } else if (reward.type === "stars") {
        newStars += reward.amount;
      } else if (reward.type === "xp") {
        newXp += reward.amount;
      }

      const updated: UserAccount = {
        ...user,
        coins: newCoins,
        stars: newStars,
        xp: newXp,
      };

      saveUser(updated);
      onUserUpdate(updated);
      setCanSpinFree(false);
    }, 4000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-gradient-to-b from-[#122b68] via-[#0b1d47] to-[#06112a] border-2 border-cyan-400/60 rounded-3xl max-w-md w-full p-6 relative shadow-2xl overflow-hidden flex flex-col items-center text-center">
        {/* Blue Aura Glow */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-32 bg-cyan-500/30 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-2xl bg-blue-950/80 hover:bg-blue-900 text-sky-200 hover:text-white border border-cyan-400/40 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header in Blue Theme */}
        <div className="mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 text-xs font-black uppercase tracking-wider mb-1 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            Roue de la Fortune SoykGames
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-heading tracking-tight drop-shadow-md">
            SPIN & WIN BLEU
          </h2>
          <p className="text-xs text-sky-200">
            Tournez la roue bleue pour remporter pièces d'or, étoiles et savoirs !
          </p>
        </div>

        {/* Wheel Container in Blue Theme */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 my-2 flex items-center justify-center">
          {/* Outer Ring Bulb frame */}
          <div className="absolute inset-0 rounded-full border-4 border-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.6)] pointer-events-none z-10 flex items-center justify-center">
            {/* Pointer arrow at top */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[22px] border-t-cyan-300 drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] z-30 animate-bounceSlow" />
          </div>

          {/* Spinning Wheel */}
          <div
            className="w-full h-full rounded-full overflow-hidden relative shadow-2xl transition-transform duration-[4000ms] ease-out border-4 border-blue-950"
            style={{
              transform: `rotate(${rotation}deg)`,
            }}
          >
            {SEGMENTS.map((seg, idx) => {
              const startAngle = idx * degreesPerSegment;
              return (
                <div
                  key={idx}
                  className="absolute top-0 left-0 w-full h-full origin-center"
                  style={{
                    transform: `rotate(${startAngle}deg)`,
                    clipPath: "polygon(50% 50%, 30% 0%, 70% 0%)",
                    backgroundColor: seg.color,
                  }}
                >
                  <div
                    className="absolute top-3 left-1/2 -translate-x-1/2 flex flex-col items-center font-black text-xs drop-shadow"
                    style={{
                      transform: "rotate(0deg)",
                      color: seg.textColor,
                    }}
                  >
                    <span className="text-base">{seg.icon}</span>
                    <span className="text-[11px] font-black uppercase tracking-tight">{seg.label}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Center Hub Button in Electric Blue 3D */}
          <button
            onClick={handleSpin}
            disabled={isSpinning}
            className="absolute z-20 w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-gradient-to-tr from-blue-700 via-sky-500 to-cyan-300 border-2 border-white shadow-xl flex flex-col items-center justify-center cursor-pointer transition hover:scale-105 active:scale-95 disabled:opacity-75"
          >
            <span className="text-slate-950 font-black text-xs uppercase tracking-wider drop-shadow-sm">
              {isSpinning ? "..." : "SPIN"}
            </span>
          </button>
        </div>

        {/* Won Banner */}
        {wonReward && (
          <div className="my-3 p-3 rounded-2xl bg-cyan-500/20 border-2 border-cyan-400 text-cyan-200 text-sm font-black animate-fadeIn flex items-center justify-center gap-2 shadow-lg">
            <span className="text-2xl">{wonReward.icon}</span>
            <span>Bravo ! Vous avez gagné {wonReward.label} ({wonReward.sublabel}) !</span>
          </div>
        )}

        {/* Spin action button in Blue Theme */}
        <div className="w-full mt-3 space-y-2">
          <button
            onClick={handleSpin}
            disabled={isSpinning}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400 hover:from-blue-500 hover:to-cyan-300 text-white font-black text-sm uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shadow-xl shadow-cyan-500/20 border border-cyan-300 active:scale-95 disabled:opacity-60"
          >
            <Sparkles className="w-5 h-5 text-cyan-100" />
            <span>{isSpinning ? "La roue tourne..." : canSpinFree ? "Lancer le Tirage Gratuit 🎡" : "Relancer (🪙 50)"}</span>
          </button>

          <div className="flex items-center justify-between text-xs text-sky-200 px-2 font-bold">
            <span className="flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-cyan-400" /> Solde : {user.coins || 0} 🪙
            </span>
            <span className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-sky-300" /> {user.stars || 0} ⭐
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
