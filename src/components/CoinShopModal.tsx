import React, { useState, useEffect } from "react";
import { UserAccount } from "../types";
import { saveUser } from "../utils/storage";
import { sounds } from "../utils/sound";
import { useTranslation } from "../utils/i18n";
import {
  X,
  Coins,
  Gift,
  Sparkles,
  CheckCircle2,
  Trophy,
  Star,
  Zap,
  Clock,
  ShieldCheck,
  Award,
} from "lucide-react";

interface CoinShopModalProps {
  user: UserAccount;
  onClose: () => void;
  onUserUpdate: (updatedUser: UserAccount) => void;
}

export const CoinShopModal: React.FC<CoinShopModalProps> = ({
  user,
  onClose,
  onUserUpdate,
}) => {
  const { t } = useTranslation();

  // 1. Daily login gift state + 24h countdown
  const [timeUntilDaily, setTimeUntilDaily] = useState<string>("");
  const [canClaimDaily, setCanClaimDaily] = useState<boolean>(() => {
    try {
      const lastClaim = localStorage.getItem("soykgames_last_daily_claim");
      if (!lastClaim) return true;
      const hours = (Date.now() - Number(lastClaim)) / (1000 * 60 * 60);
      return hours >= 24;
    } catch {
      return true;
    }
  });

  // 2. One-time welcome pack
  const [hasClaimedStarter, setHasClaimedStarter] = useState<boolean>(() => {
    try {
      return localStorage.getItem("soykgames_claimed_starter_pack") === "true";
    } catch {
      return false;
    }
  });

  const [notification, setNotification] = useState("");

  // Update countdown timer
  useEffect(() => {
    const updateCountdown = () => {
      try {
        const lastClaim = localStorage.getItem("soykgames_last_daily_claim");
        if (!lastClaim) {
          setCanClaimDaily(true);
          setTimeUntilDaily("");
          return;
        }
        const diffMs = 24 * 60 * 60 * 1000 - (Date.now() - Number(lastClaim));
        if (diffMs <= 0) {
          setCanClaimDaily(true);
          setTimeUntilDaily("");
        } else {
          setCanClaimDaily(false);
          const hours = Math.floor(diffMs / (1000 * 60 * 60));
          const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
          setTimeUntilDaily(`${hours}h ${minutes}m ${seconds}s`);
        }
      } catch {
        setCanClaimDaily(true);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Claim daily bonus
  const handleClaimDaily = () => {
    if (!canClaimDaily) return;
    sounds.playWin();
    const bonus = 250;
    const updated: UserAccount = {
      ...user,
      coins: (user.coins || 0) + bonus,
    };
    saveUser(updated);
    onUserUpdate(updated);
    try {
      localStorage.setItem("soykgames_last_daily_claim", String(Date.now()));
    } catch {}
    setCanClaimDaily(false);
    setNotification(`🎁 Cadeau quotidien récupéré : +${bonus} Pièces d'Or !`);
  };

  // Claim one-time starter welcome pack
  const handleClaimStarter = () => {
    if (hasClaimedStarter) return;
    sounds.playWin();
    const bonus = 200;
    const updated: UserAccount = {
      ...user,
      coins: (user.coins || 0) + bonus,
    };
    saveUser(updated);
    onUserUpdate(updated);
    try {
      localStorage.setItem("soykgames_claimed_starter_pack", "true");
    } catch {}
    setHasClaimedStarter(true);
    setNotification(`✨ Pack de Bienvenue récupéré : +${bonus} Pièces d'Or !`);
  };

  // Exchange 5 Stars for 100 Coins
  const handleExchangeStars = () => {
    if ((user.stars || 0) < 5) {
      sounds.playClick();
      setNotification(`⭐ Il vous faut au moins 5 Étoiles (Gagnées lors de vos victoires).`);
      return;
    }
    sounds.playWin();
    const updated: UserAccount = {
      ...user,
      stars: (user.stars || 0) - 5,
      coins: (user.coins || 0) + 100,
    };
    saveUser(updated);
    onUserUpdate(updated);
    setNotification(`🔄 Échange réussi : -5 Étoiles ➔ +100 Pièces d'Or !`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-gradient-to-b from-[#152a5a] via-[#0d1d44] to-[#08122c] border-2 border-amber-400/50 rounded-3xl max-w-md w-full p-6 relative shadow-2xl overflow-hidden space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Ambient Glow */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-24 bg-amber-500/30 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-blue-400/20 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/25 border border-amber-400/50 flex items-center justify-center text-amber-300 text-xl shadow-md">
              🪙
            </div>
            <div>
              <h2 className="text-lg font-black text-white font-heading">Banque & Récompenses</h2>
              <p className="text-xs text-sky-200">Gérez vos pièces d'or et débloquez les niveaux</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Balance Card */}
        <div className="p-3.5 rounded-2xl bg-blue-950/70 border border-blue-400/30 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-sky-300 uppercase tracking-wider block">Solde Actuel</span>
            <span className="text-[11px] text-slate-300">Étoiles : <b className="text-amber-300">{user.stars || 0} ⭐</b></span>
          </div>
          <div className="flex items-center gap-1.5 text-xl font-black text-amber-300">
            <Coins className="w-5 h-5 text-amber-400" />
            <span>{user.coins || 0}</span>
            <span className="text-xs text-amber-400/80">Pièces</span>
          </div>
        </div>

        {notification && (
          <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* 1. Daily Bonus Card */}
        <div className="p-4 rounded-2xl game-blue-bar relative overflow-hidden flex items-center justify-between gap-3 border border-blue-400/30">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center text-2xl shadow-md border border-amber-200 shrink-0">
              🎁
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Cadeau Quotidien</h3>
              <p className="text-xs text-amber-300 font-bold">+250 Pièces d'Or</p>
              {!canClaimDaily && timeUntilDaily && (
                <div className="flex items-center gap-1 text-[10px] text-sky-300 mt-0.5">
                  <Clock className="w-3 h-3 text-sky-400" />
                  <span>Disponible dans : {timeUntilDaily}</span>
                </div>
              )}
            </div>
          </div>
          <button
            onClick={handleClaimDaily}
            disabled={!canClaimDaily}
            className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition cursor-pointer shadow-md shrink-0 ${
              !canClaimDaily
                ? "bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed"
                : "game-btn-3d-yellow text-slate-950 hover:scale-105"
            }`}
          >
            {canClaimDaily ? "Récupérer" : "Verrouillé"}
          </button>
        </div>

        {/* 2. Welcome Starter Pack (Once per account) */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-emerald-400/30 relative overflow-hidden flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-xl shadow-md border border-emerald-300 shrink-0">
              🌟
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-black text-white">Pack de Bienvenue</h3>
                <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 text-[9px] font-black rounded uppercase">
                  Unique
                </span>
              </div>
              <p className="text-xs text-emerald-300 font-bold">+200 Pièces pour débuter</p>
            </div>
          </div>
          <button
            onClick={handleClaimStarter}
            disabled={hasClaimedStarter}
            className={`px-4 py-2 rounded-xl font-black text-xs uppercase tracking-wider transition cursor-pointer shadow-md shrink-0 ${
              hasClaimedStarter
                ? "bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed"
                : "bg-emerald-500 hover:bg-emerald-400 text-slate-950 hover:scale-105"
            }`}
          >
            {hasClaimedStarter ? "Déjà Utilisé" : "Débloquer"}
          </button>
        </div>

        {/* 3. Star Converter (5 Stars -> 100 Coins) */}
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-amber-400/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-xl shadow-md border border-amber-300 shrink-0">
              ⭐
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Échange d'Étoiles</h3>
              <p className="text-xs text-sky-200">Convertissez <b>5 Étoiles</b> en <b>+100 Pièces</b></p>
            </div>
          </div>
          <button
            onClick={handleExchangeStars}
            disabled={(user.stars || 0) < 5}
            className={`px-3 py-2 rounded-xl font-black text-xs uppercase tracking-wider transition cursor-pointer shadow-md shrink-0 ${
              (user.stars || 0) < 5
                ? "bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed opacity-60"
                : "game-btn-3d-yellow text-slate-950 hover:scale-105"
            }`}
          >
            Échanger
          </button>
        </div>

        {/* 4. How to Earn Coins Authentically */}
        <div className="p-3.5 rounded-2xl bg-blue-950/40 border border-blue-400/20 space-y-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            Comment gagner plus de pièces ?
          </span>
          <ul className="text-xs text-slate-300 space-y-1.5">
            <li className="flex items-center justify-between">
              <span>🏆 Victoire en Match Solo :</span>
              <span className="font-bold text-amber-300">+50 à +100 Pièces</span>
            </li>
            <li className="flex items-center justify-between">
              <span>🛡️ Victoire en Bataille 2v2 :</span>
              <span className="font-bold text-amber-300">+120 Pièces</span>
            </li>
            <li className="flex items-center justify-between">
              <span>🎯 Défi GeoGuessr Réussi :</span>
              <span className="font-bold text-amber-300">+80 Pièces</span>
            </li>
            <li className="flex items-center justify-between">
              <span>🎡 Tourner la Roue de la Fortune :</span>
              <span className="font-bold text-amber-300">Jusqu'à +500 Pièces</span>
            </li>
          </ul>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold transition cursor-pointer border border-slate-700"
        >
          Fermer la banque
        </button>
      </div>
    </div>
  );
};

