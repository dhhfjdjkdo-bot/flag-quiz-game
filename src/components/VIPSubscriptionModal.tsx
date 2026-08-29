import React, { useState } from "react";
import { UserAccount } from "../types";
import { sounds } from "../utils/sound";
import { saveUser } from "../utils/storage";
import { validateCardDetails, getCardBrand } from "../utils/cardValidation";
import {
  X,
  Crown,
  Sparkles,
  Infinity,
  ShieldCheck,
  CheckCircle2,
  Lock,
  CreditCard,
  Zap,
  Flame,
  Award,
  Star,
  Globe2,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

interface VIPSubscriptionModalProps {
  user: UserAccount;
  onClose: () => void;
  onUserUpdate: (updatedUser: UserAccount) => void;
}

export const VIPSubscriptionModal: React.FC<VIPSubscriptionModalProps> = ({
  user,
  onClose,
  onUserUpdate,
}) => {
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardHolder, setCardHolder] = useState(user.pseudo || "");
  const [cardCountry, setCardCountry] = useState(user.country || "France 🇫🇷");
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [useStripeHosted, setUseStripeHosted] = useState(false);

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(" ");
    } else {
      return value;
    }
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    if (v.length >= 2) {
      return `${v.substring(0, 2)}/${v.substring(2, 4)}`;
    }
    return v;
  };

  const handleStripeCheckout = async () => {
    setIsProcessing(true);
    setErrorMsg(null);
    sounds.playClick();

    try {
      const res = await fetch("/api/vip/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email || `${user.pseudo.toLowerCase().replace(/\s+/g, "")}@player.soykgames.com`,
          pseudo: user.pseudo,
          originUrl: window.location.origin,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.url) {
        throw new Error(data.error || "Stripe n'est pas configuré. Veuillez utiliser le formulaire de carte ci-dessous.");
      }

      window.location.href = data.url;
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur de redirection Stripe.");
      setIsProcessing(false);
    }
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const check = validateCardDetails(cardNumber, cardExpiry, cardCvc);
    if (!check.valid) {
      setErrorMsg(check.error || "Coordonnées de carte bancaire invalides.");
      sounds.playIncorrect();
      return;
    }

    if (!cardHolder.trim()) {
      setErrorMsg("Veuillez saisir le nom du titulaire sur la carte.");
      return;
    }

    setIsProcessing(true);
    sounds.playClick();

    try {
      const cleanCard = cardNumber.replace(/\s+/g, "");
      const res = await fetch("/api/vip/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email || `${user.pseudo.toLowerCase().replace(/\s+/g, "")}@player.soykgames.com`,
          pseudo: user.pseudo,
          cardNumber: cleanCard,
          cardExpiry,
          cardCvc,
          cardHolderName: cardHolder,
          cardBrand: check.brand,
          country: cardCountry,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        sounds.playFanfare();
        const updated: UserAccount = {
          ...user,
          isVip: true,
          infiniteCoins: true,
          vipSince: Date.now(),
          vipPlan: "lifetime",
          coins: (user.coins ?? 750) + 100000,
          unlockedLevels: [
            ...user.unlockedLevels,
            "level_flags_1",
            "level_capitals_1",
            "level_discoveries_1",
            "level_history_1",
            "level_maps_1",
            "level_paint_1",
            "level_places_1",
            "level_empires_1",
            "level_surface_1",
            "level_duel_ai",
            "level_vip_zen",
            "level_vip_imperial",
            "level_vip_boss",
          ],
        };
        if (!updated.unlockedBadges.includes("vip_royal")) {
          updated.unlockedBadges.push("vip_royal");
        }
        saveUser(updated);
        onUserUpdate(updated);
        setSuccess(true);
      } else {
        setErrorMsg(data.error || "Erreur de paiement. Veuillez vérifier votre carte.");
      }
    } catch {
      setErrorMsg("Erreur de communication avec le serveur.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="glass-panel rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative text-slate-100 flex flex-col max-h-[94vh] border border-amber-500/40 my-auto">
        {/* Header with VIP Gold Banner */}
        <div className="p-4 sm:p-5 border-b border-amber-500/30 flex items-center justify-between bg-gradient-to-r from-amber-600 via-amber-700 to-yellow-600 text-slate-950 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white/20 border border-white/40 flex items-center justify-center shadow-lg text-2xl sm:text-3xl shrink-0">
              👑
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-lg sm:text-2xl font-heading uppercase tracking-wide text-white drop-shadow">
                  Pass VIP Royal SoykGames
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-slate-950/40 text-amber-300 text-[10px] font-black uppercase tracking-wider border border-amber-400/40">
                  À Vie
                </span>
              </div>
              <p className="text-xs text-amber-100 font-medium">
                Débloquez tous les avantages, pièces infinies et modes impériaux.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-black/20 hover:bg-black/40 text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {success ? (
            /* Success State */
            <div className="text-center py-8 space-y-4">
              <div className="w-20 h-20 rounded-3xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center mx-auto text-4xl shadow-xl shadow-amber-500/20 animate-bounce">
                👑
              </div>
              <h3 className="text-2xl font-black font-heading text-amber-400">
                Félicitations ! Vous êtes VIP Royal à Vie !
              </h3>
              <p className="text-sm text-slate-300 max-w-md mx-auto">
                Votre abonnement VIP à 1,00 € a été validé avec succès. Toutes vos récompenses royales et vos pièces infinies sont désormais activées !
              </p>
              <div className="p-4 rounded-2xl bg-slate-900 border border-amber-500/30 max-w-sm mx-auto text-left space-y-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" /> <span>Pièces d'or infinies débloquées</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" /> <span>Tous les 198 pays et modes VIP ouverts</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" /> <span>Badge Royal 👑 affiché sur votre profil</span>
                </div>
              </div>
              <button
                onClick={() => {
                  sounds.playClick();
                  onClose();
                }}
                className="game-btn-3d-yellow px-8 py-3 rounded-2xl font-black text-slate-950 uppercase tracking-wider text-sm cursor-pointer shadow-lg"
              >
                Profiter de mes Avantages VIP
              </button>
            </div>
          ) : (
            <>
              {/* VIP Perks Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center text-xl shrink-0">
                    🪙
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-white uppercase">Pièces d'Or Illimitées</h4>
                    <p className="text-[11px] text-amber-200/80">
                      Jouez sans jamais manquer de pièces pour les indices, jokers et niveaux.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-400/20 text-sky-300 flex items-center justify-center text-xl shrink-0">
                    🔓
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-white uppercase">Tous Niveaux Débloqués</h4>
                    <p className="text-[11px] text-sky-200/80">
                      Accès immédiat et illimité aux 198 pays, cartes et encyclopédies.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-violet-500/10 border border-violet-500/30 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-violet-400/20 text-violet-300 flex items-center justify-center text-xl shrink-0">
                    👑
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-white uppercase">3 Modes VIP Exclusifs</h4>
                    <p className="text-[11px] text-violet-200/80">
                      Mode Impérial Suprême, Mode Zen Sans Chrono et Duel Boss Légendaire.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-400/20 text-emerald-300 flex items-center justify-center text-xl shrink-0">
                    💎
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-white uppercase">Badge VIP & Aura Dorée</h4>
                    <p className="text-[11px] text-emerald-200/80">
                      Affichez votre statut royal sur le classement en ligne mondial.
                    </p>
                  </div>
                </div>
              </div>

              {/* Interactive Realistic Bank Card Preview */}
              <div className="relative w-full max-w-sm mx-auto h-48 rounded-2xl p-4 sm:p-5 text-white shadow-2xl flex flex-col justify-between overflow-hidden bg-gradient-to-tr from-[#121c38] via-[#1b2b52] to-[#2b4480] border border-blue-400/40">
                <div className="absolute top-0 right-0 w-44 h-44 bg-cyan-400/10 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

                {/* Top Row: Chip + Brand */}
                <div className="flex items-center justify-between z-10">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-7 rounded-md bg-gradient-to-tr from-amber-300 to-yellow-500 border border-yellow-200/80 shadow flex items-center justify-center">
                      <div className="w-6 h-4 border border-amber-800/40 rounded-xs grid grid-cols-2 gap-0.5 opacity-60">
                        <div className="border-r border-amber-800/40" />
                        <div />
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-bold tracking-widest text-slate-300 uppercase">
                      Soyk Secure
                    </span>
                  </div>
                  <div className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/20 backdrop-blur-sm text-xs font-black tracking-wider uppercase text-amber-300">
                    {getCardBrand(cardNumber)}
                  </div>
                </div>

                {/* Center: Card Number */}
                <div className="z-10 py-1">
                  <div className="font-mono text-base sm:text-lg tracking-widest font-black drop-shadow text-slate-100">
                    {cardNumber ? cardNumber : "•••• •••• •••• ••••"}
                  </div>
                </div>

                {/* Bottom Row: Holder & Expiry */}
                <div className="flex items-end justify-between z-10 text-xs">
                  <div>
                    <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                      Titulaire
                    </div>
                    <div className="font-bold tracking-wide uppercase truncate max-w-[170px] text-white">
                      {cardHolder || user.pseudo || "VOTRE NOM"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                      Expire
                    </div>
                    <div className="font-mono font-bold text-white">
                      {cardExpiry || "MM/AA"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Security Banner: Anti Fake Cards */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-amber-500/30 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Validation bancaire Luhn et cryptage SSL 256-bit actif.</span>
                </div>
                <button
                  type="button"
                  onClick={handleStripeCheckout}
                  className="text-xs text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 shrink-0 cursor-pointer underline"
                >
                  <Lock className="w-3 h-3" />
                  <span>Portail Stripe 3D Secure</span>
                </button>
              </div>

              {/* Secure Payment Card Form */}
              <form onSubmit={handlePay} className="space-y-4 pt-1">
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3.5 shadow-inner">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-black uppercase text-white tracking-wider">
                        Coordonnées de la Carte Bancaire
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Contrôle Anti-Fausse Carte</span>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-medium">
                      ⚠️ {errorMsg}
                    </div>
                  )}

                  {/* Card Number Input */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-300 block mb-1">
                      Numéro de carte bancaire (16 chiffres vérifiés par Luhn)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        maxLength={19}
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="4532 8900 1234 5678"
                        className="w-full pl-3 pr-24 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
                        required
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-amber-400">
                        {getCardBrand(cardNumber)}
                      </span>
                    </div>
                  </div>

                  {/* Expiry & CVC Row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-300 block mb-1">
                        Date d'expiration (MM/AA)
                      </label>
                      <input
                        type="text"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                        placeholder="12/28"
                        className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-300 block mb-1">
                        Code CVC / CVV (3 chiffres)
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value.replace(/[^0-9]/g, ""))}
                        placeholder="•••"
                        className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
                        required
                      />
                    </div>
                  </div>

                  {/* Cardholder Name */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-300 block mb-1">
                      Nom et prénom du titulaire
                    </label>
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="Ex: Jean Dupont"
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
                      required
                    />
                  </div>
                </div>

                {/* Price & Guarantee Callout */}
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30">
                  <div>
                    <span className="text-[11px] font-bold text-slate-400 block">
                      Montant du règlement unique
                    </span>
                    <span className="text-xl font-black text-amber-300 font-heading">
                      1,00 € TTC
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-emerald-400 flex items-center justify-end gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Accès à vie sans récurrence
                    </span>
                    <span className="text-[10px] text-slate-400">Activé instantanément</span>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full game-btn-3d-yellow py-3.5 rounded-2xl font-black text-slate-950 uppercase tracking-wide text-sm flex items-center justify-center gap-2 cursor-pointer transition hover:scale-[1.01] active:scale-95 disabled:opacity-50"
                >
                  {isProcessing ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Validation bancaire en cours...</span>
                    </div>
                  ) : (
                    <>
                      <Crown className="w-4 h-4" />
                      <span>Valider 1,00 € & Devenir VIP Immédiatement</span>
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
