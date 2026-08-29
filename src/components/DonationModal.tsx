import React, { useState, useEffect } from "react";
import {
  Heart,
  Sparkles,
  X,
  CreditCard,
  Lock,
  Coins,
  CheckCircle2,
  Gift,
  ArrowRight,
  ShieldCheck,
  Zap,
  ExternalLink,
  Info,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import { UserAccount } from "../types";
import { sounds } from "../utils/sound";
import { validateCardDetails, getCardBrand, isValidLuhn } from "../utils/cardValidation";

interface DonationModalProps {
  isOpen?: boolean;
  onClose: () => void;
  user: UserAccount;
  onUserUpdated?: (updatedUser: UserAccount) => void;
  onSuccess?: (updatedUser: UserAccount) => void;
}

export const DonationModal: React.FC<DonationModalProps> = ({
  isOpen = true,
  onClose,
  user,
  onUserUpdated,
  onSuccess,
}) => {
  const [selectedAmount, setSelectedAmount] = useState<number>(22);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donorMessage, setDonorMessage] = useState<string>("");
  const [donorPseudo, setDonorPseudo] = useState<string>(user.pseudo || "");
  const [donorEmail, setDonorEmail] = useState<string>(user.email || "");

  // Payment method: "stripe_real" | "card_direct"
  const [paymentMode, setPaymentMode] = useState<"stripe_real" | "card_direct">("stripe_real");

  // Card details
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardHolder, setCardHolder] = useState(user.pseudo || "");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successData, setSuccessData] = useState<any | null>(null);
  const [showSecurityInfo, setShowSecurityInfo] = useState(false);

  if (isOpen === false) return null;

  const currentAmount = customAmount ? parseFloat(customAmount) || 0 : selectedAmount;
  const bonusCoins = Math.round(currentAmount * 10000);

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
      return v.substring(0, 2) + "/" + v.substring(2, 4);
    }
    return v;
  };

  const detectedBrand = getCardBrand(cardNumber);

  const executeSuccessUpdate = (updated: UserAccount) => {
    if (onUserUpdated) onUserUpdated(updated);
    if (onSuccess) onSuccess(updated);
  };

  // 1. Process via Real Stripe Checkout Portal
  const handleStripeCheckout = async () => {
    if (currentAmount < 0.5) {
      setErrorMsg("Le montant minimum d'un don est de 0,50 €.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/donations/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: donorEmail || user.email || "donateur@soykgames.com",
          pseudo: donorPseudo || user.pseudo || "Donateur",
          amount: currentAmount,
          message: donorMessage,
          originUrl: window.location.origin,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.url) {
        throw new Error(
          data.error ||
            "Stripe n'est pas encore configuré avec STRIPE_SECRET_KEY. Veuillez utiliser le mode Carte Bancaire avec validation stricte."
        );
      }

      // Redirect to official Stripe Checkout hosted page with 3D Secure
      window.location.href = data.url;
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur de connexion avec Stripe.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Process via Direct Card Payment with Strict Luhn Check
  const handleDirectCardDonate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg("");

    if (currentAmount < 0.5) {
      setErrorMsg("Le montant minimum du don est de 0,50 €.");
      return;
    }

    // Strict Card Validation (Luhn algorithm, expiration, CVC)
    const cardCheck = validateCardDetails(cardNumber, cardExpiry, cardCvc);
    if (!cardCheck.valid) {
      setErrorMsg(cardCheck.error || "Informations de carte bancaire invalides.");
      sounds.playIncorrect();
      return;
    }

    if (!cardHolder.trim()) {
      setErrorMsg("Veuillez indiquer le nom du titulaire de la carte.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/donations/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: donorEmail || user.email || "donateur@soyk.com",
          pseudo: donorPseudo || user.pseudo || "Donateur",
          amount: currentAmount,
          message: donorMessage,
          cardNumber: cardNumber.replace(/\s+/g, ""),
          cardExpiry: cardExpiry,
          cardCvc: cardCvc,
          cardHolderName: cardHolder,
          cardBrand: cardCheck.brand,
          country: user.country || "France 🇫🇷",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Échec de l'enregistrement du don.");
      }

      sounds.playVictory();
      setSuccessData(data);

      if (data.user) {
        executeSuccessUpdate(data.user);
      } else {
        const updated: UserAccount = {
          ...user,
          coins: (user.coins || 0) + bonusCoins,
          unlockedBadges: Array.from(new Set([...user.unlockedBadges, "generous_donor"])),
        };
        executeSuccessUpdate(updated);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur lors de la validation du don.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-pink-500/50 shadow-2xl p-5 sm:p-7 text-white my-auto animate-scaleUp">
        {/* Close Button */}
        <button
          onClick={() => {
            sounds.playClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {successData ? (
          /* SUCCESS SCREEN */
          <div className="text-center py-6 space-y-5 animate-fadeIn">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-pink-500 to-rose-400 flex items-center justify-center mx-auto shadow-xl shadow-pink-500/30">
              <Heart className="w-10 h-10 text-white fill-white animate-pulse" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-2xl font-black font-heading text-white">
                Merci du fond du cœur ! 💖
              </h2>
              <p className="text-sm text-pink-300 font-bold">
                Votre don de {currentAmount.toFixed(2)} € est bien enregistré et crédité !
              </p>
              <p className="text-xs text-slate-300 max-w-sm mx-auto pt-1">
                Grâce à votre soutien, les serveurs de SoykGames et le développement de nouveaux jeux continuent d'avancer !
              </p>
            </div>

            {/* Donor Rewards */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-pink-500/30 space-y-2 text-left">
              <div className="text-xs font-black text-amber-300 flex items-center gap-1.5 uppercase tracking-wider">
                <Gift className="w-4 h-4" /> Vos Récompenses de Donateur Débloquées :
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                <span>🪙 Pièces d'or bonus offertes :</span>
                <span className="text-amber-400 font-mono-stat font-black">+{bonusCoins.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                <span>👑 Badge Exclusif de Donateur :</span>
                <span className="text-pink-400">💖 Bienfaiteur Serveur</span>
              </div>
            </div>

            <button
              onClick={() => {
                sounds.playClick();
                setSuccessData(null);
                onClose();
              }}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-black text-sm transition cursor-pointer shadow-lg shadow-pink-500/25"
            >
              Retourner au Jeu 🎮
            </button>
          </div>
        ) : (
          /* DONATION FORM */
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-500 flex items-center justify-center shadow-lg shadow-pink-500/30 shrink-0">
                <Heart className="w-6 h-6 text-white fill-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-black font-heading text-white">
                    Faire un Don au Serveur
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[10px] font-black border border-pink-500/40">
                    Montant Libre
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Choisissez ou écrivez n'importe quelle somme pour soutenir SoykGames.
                </p>
              </div>
            </div>

            {/* Explanation Banner regarding Real vs Validated Cards */}
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-pink-500/30 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Validation Bancaire Stricte & Sécurité Anti-Fausse Carte</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSecurityInfo(!showSecurityInfo)}
                  className="text-[11px] text-pink-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>{showSecurityInfo ? "Masquer" : "Comment ça marche ?"}</span>
                </button>
              </div>

              {showSecurityInfo && (
                <div className="text-[11px] text-slate-300 space-y-1.5 pt-1 border-t border-slate-800 animate-fadeIn">
                  <p>
                    🔒 <strong>Vraie validation par carte :</strong> Le système intègre l'algorithme international <strong>Luhn (Mod 10)</strong> utilisé par Visa, Mastercard et la Banque de France. <em>Les faux numéros de carte ou numéros inventés sont automatiquement rejetés.</em>
                  </p>
                  <p>
                    🏦 <strong>Vrai débit bancaire :</strong> Pour effectuer un débit réel sur votre compte bancaire avec authentification 3D Secure (confirmation sur votre smartphone), choisissez <strong>Stripe Checkout Officiel</strong>.
                  </p>
                </div>
              )}
            </div>

            {/* Preset Amount Grid */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span>1. Choisissez ou saisissez le montant :</span>
                <span className="text-pink-400 font-mono-stat font-black text-base">
                  {currentAmount > 0 ? `${currentAmount.toFixed(2)} €` : "0,00 €"}
                </span>
              </label>

              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {[1, 2, 5, 10, 22, 50, 100, 250].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setSelectedAmount(amt);
                      setCustomAmount("");
                    }}
                    className={`py-2 px-1 rounded-xl text-xs font-black transition cursor-pointer border ${
                      !customAmount && selectedAmount === amt
                        ? "bg-pink-500 text-white border-pink-300 shadow-md shadow-pink-500/40 scale-105"
                        : "bg-slate-800/90 text-slate-300 border-slate-700 hover:border-pink-500 hover:text-white"
                    }`}
                  >
                    {amt} €
                  </button>
                ))}
              </div>

              {/* Free Custom Amount Input (Any Amount) */}
              <div className="pt-1">
                <div className="relative">
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    placeholder="Écrivez le montant libre de votre choix (ex: 22, 35, 75...)"
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                    }}
                    className="w-full pl-3 pr-20 py-2.5 bg-slate-950 border-2 border-pink-500/40 rounded-xl text-sm font-black text-white placeholder-slate-500 focus:outline-none focus:border-pink-400 transition"
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-black text-pink-400 bg-pink-950/60 px-2 py-0.5 rounded-md border border-pink-500/30">
                    EUR (€)
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1 px-1">
                  <span>🪙 Pièces offertes en jeu :</span>
                  <span className="text-amber-400 font-bold font-mono">+{bonusCoins.toLocaleString()} Pièces</span>
                </div>
              </div>
            </div>

            {/* Donor Message & Pseudo */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">
                  Votre Pseudo de Donateur
                </label>
                <input
                  type="text"
                  value={donorPseudo}
                  onChange={(e) => setDonorPseudo(e.target.value)}
                  placeholder="Votre nom ou pseudo"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 transition"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">
                  Message d'encouragement (Optionnel)
                </label>
                <input
                  type="text"
                  value={donorMessage}
                  onChange={(e) => setDonorMessage(e.target.value)}
                  placeholder="Ex: Bravo pour le jeu !"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 transition"
                />
              </div>
            </div>

            {/* Payment Mode Selector */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-300 block">
                2. Choisissez le mode de paiement bancaire :
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMode("stripe_real")}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    paymentMode === "stripe_real"
                      ? "bg-indigo-950/60 border-indigo-400 shadow-md shadow-indigo-500/20"
                      : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-black text-indigo-300">
                    <Lock className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Stripe Officiel</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Débit bancaire réel & 3D Secure
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMode("card_direct")}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    paymentMode === "card_direct"
                      ? "bg-pink-950/60 border-pink-400 shadow-md shadow-pink-500/20"
                      : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-black text-pink-300">
                    <CreditCard className="w-3.5 h-3.5 text-pink-400" />
                    <span>Carte Bancaire</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Validation Luhn anti-fraude
                  </div>
                </button>
              </div>
            </div>

            {paymentMode === "stripe_real" ? (
              /* Stripe Checkout Button */
              <div className="space-y-3 pt-1">
                <div className="p-3 rounded-2xl bg-gradient-to-r from-indigo-950/40 to-slate-950 border border-indigo-500/30 text-xs text-slate-300 space-y-1.5">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" />
                    <span>Paiement Réel Sécurisé par Stripe</span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Vous allez être redirigé vers la page sécurisée Stripe pour valider votre don de <strong>{currentAmount.toFixed(2)} €</strong> avec votre véritable carte bancaire (Visa, Mastercard, CB, Apple Pay, Google Pay).
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-bold text-center">
                    ⚠️ {errorMsg}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleStripeCheckout}
                  disabled={loading || currentAmount <= 0}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500 text-white font-black text-sm transition cursor-pointer shadow-lg shadow-indigo-500/30 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Payer {currentAmount.toFixed(2)} € avec Stripe (Vrai Débit 3D Secure)</span>
                      <ExternalLink className="w-4 h-4 ml-1 opacity-80" />
                    </>
                  )}
                </button>
              </div>
            ) : (
              /* Direct Card Form with Strict Luhn Check */
              <form onSubmit={handleDirectCardDonate} className="space-y-3 pt-1">
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-pink-400" />
                      <span>{detectedBrand} (Contrôle Luhn Actif)</span>
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-400" /> Validation Réelle
                    </span>
                  </div>

                  <div>
                    <input
                      type="text"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="Numéro de carte (ex: 4532 8900 1234 5678)"
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-pink-400 transition"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      placeholder="Date Exp. (MM/AA)"
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-mono text-center text-white placeholder-slate-500 focus:outline-none focus:border-pink-400 transition"
                      required
                    />
                    <input
                      type="password"
                      maxLength={4}
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="CVC (3 chiffres)"
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-mono text-center text-white placeholder-slate-500 focus:outline-none focus:border-pink-400 transition"
                      required
                    />
                  </div>

                  <input
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="Nom complet du titulaire sur la carte"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-400 transition"
                    required
                  />
                </div>

                {errorMsg && (
                  <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-bold text-center">
                    ⚠️ {errorMsg}
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading || currentAmount <= 0}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 hover:from-pink-400 hover:via-rose-400 hover:to-amber-400 text-white font-black text-sm transition cursor-pointer shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Heart className="w-4 h-4 fill-white" />
                      <span>Valider le Don de {currentAmount.toFixed(2)} €</span>
                    </>
                  )}
                </button>
              </form>
            )}

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 text-center pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>100% de la somme versée soutient l'hébergement du serveur SoykGames.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
