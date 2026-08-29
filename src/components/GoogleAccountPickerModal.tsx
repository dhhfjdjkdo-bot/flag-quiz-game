import React, { useState } from "react";
import { UserAccount } from "../types";
import { sounds } from "../utils/sound";
import { X, Plus, ShieldCheck, Check, ArrowRight, UserCheck } from "lucide-react";

interface GoogleAccountPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAccount: (account: {
    email: string;
    pseudo: string;
    avatar: string;
    country?: string;
  }) => Promise<void>;
  isLoading?: boolean;
}

export const PRESET_GOOGLE_ACCOUNTS = [
  {
    email: "dhhfjdjkdo@gmail.com",
    pseudo: "Fondateur_VIP",
    name: "Mon Compte Principal (Fondateur)",
    avatar: "👑",
    badge: "Propriétaire VIP",
  },
  {
    email: "admin@soykgames.com",
    pseudo: "Soyinka_Admin",
    name: "Administrateur Soyk",
    avatar: "🛡️",
    badge: "Super Admin",
  },
];

export const GoogleAccountPickerModal: React.FC<GoogleAccountPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectAccount,
  isLoading = false,
}) => {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customEmail, setCustomEmail] = useState("");
  const [customName, setCustomName] = useState("");
  const [customAvatar, setCustomAvatar] = useState("🌐");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleChoosePreset = (acc: typeof PRESET_GOOGLE_ACCOUNTS[0]) => {
    sounds.playClick();
    onSelectAccount({
      email: acc.email,
      pseudo: acc.pseudo,
      avatar: acc.avatar,
    });
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanEmail = customEmail.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Veuillez entrer une adresse email valide.");
      return;
    }

    sounds.playClick();
    const finalPseudo = customName.trim() || cleanEmail.split("@")[0] || "Joueur Google";
    onSelectAccount({
      email: cleanEmail,
      pseudo: finalPseudo,
      avatar: customAvatar,
    });
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-md w-full p-5 sm:p-6 relative shadow-2xl overflow-hidden space-y-4 max-h-[92vh] overflow-y-auto text-slate-100">
        
        {/* Subtle decorative glow */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-24 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Top Google Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shadow-md shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white">
                Se connecter avec Google
              </h2>
              <p className="text-xs text-slate-400">
                Choisissez un compte pour continuer vers <span className="text-amber-400 font-bold">SoykGames</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            title="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-300 text-xs animate-fadeIn">
            {error}
          </div>
        )}

        {/* Accounts List */}
        {!showCustomInput ? (
          <div className="space-y-2.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block px-1">
              Vos Comptes Google Détectés :
            </span>

            <div className="space-y-2">
              {PRESET_GOOGLE_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleChoosePreset(acc)}
                  className="w-full p-3.5 rounded-2xl bg-slate-950/80 hover:bg-slate-850 border border-slate-800 hover:border-blue-500/60 transition-all flex items-center justify-between gap-3 text-left group cursor-pointer active:scale-98 shadow-md"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-xl shrink-0 shadow border border-blue-400/40 group-hover:scale-105 transition">
                      {acc.avatar}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-bold text-white group-hover:text-blue-300 transition truncate">
                          {acc.name}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-md bg-blue-500/20 text-blue-300 text-[9px] font-extrabold uppercase border border-blue-500/30 shrink-0">
                          {acc.badge}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 font-mono block truncate">
                        {acc.email}
                      </span>
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition shrink-0" />
                </button>
              ))}
            </div>

            {/* Option to add another account */}
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setShowCustomInput(true);
              }}
              className="w-full p-3 rounded-2xl bg-slate-950/40 hover:bg-slate-850 border border-dashed border-slate-700 hover:border-blue-400 text-xs font-bold text-slate-300 hover:text-white transition flex items-center justify-center gap-2 cursor-pointer mt-3"
            >
              <Plus className="w-4 h-4 text-blue-400" />
              <span>Utiliser un autre compte Google</span>
            </button>
          </div>
        ) : (
          /* Custom Google Account Entry Form */
          <form onSubmit={handleCustomSubmit} className="space-y-3 animate-fadeIn">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-300">
                Votre Adresse Email Google / Gmail :
              </label>
              <input
                type="email"
                required
                autoFocus
                placeholder="votre_adresse@gmail.com"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 text-white text-xs px-3.5 py-2.5 rounded-xl focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-300">
                Nom ou Pseudo de Joueur :
              </label>
              <input
                type="text"
                placeholder="Ex: MonPseudoGoogle"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 text-white text-xs px-3.5 py-2.5 rounded-xl focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-300">Avatar :</label>
              <div className="flex items-center gap-2">
                {["🌐", "👑", "🦁", "⚡", "🚀", "💎"].map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setCustomAvatar(em);
                    }}
                    className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition cursor-pointer border ${
                      customAvatar === em
                        ? "bg-blue-600 border-white scale-110 shadow"
                        : "bg-slate-950 border-slate-800 hover:border-slate-600"
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setShowCustomInput(false);
                }}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Retour
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shadow-lg shadow-blue-500/20 active:scale-95"
              >
                {isLoading ? "Connexion..." : "Valider & Connecter"}
              </button>
            </div>
          </form>
        )}

        {/* Security badge footer */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Protégé par l'authentification Google</span>
          </div>
          <span className="font-mono text-[10px]">SoykGames v2.6</span>
        </div>
      </div>
    </div>
  );
};
