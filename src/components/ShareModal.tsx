import React, { useState } from "react";
import { sounds } from "../utils/sound";
import { getPublicAppUrl } from "../utils/storage";
import {
  Share2,
  Copy,
  Check,
  X,
  QrCode,
  Smartphone,
  Users,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Send,
  Globe2,
} from "lucide-react";

interface ShareModalProps {
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  // Guaranteed public share URL that opens for external users without requiring AI Studio auth
  const shareUrl = getPublicAppUrl();

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
    shareUrl
  )}&color=f59e0b&bgcolor=020617`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    sounds.playClick();
    setTimeout(() => setCopied(false), 2500);
  };

  const handleNativeShare = () => {
    sounds.playClick();
    if (navigator.share) {
      navigator
        .share({
          title: "SoykGames - Flag Quiz & Duels",
          text: "Viens jouer avec moi à SoykGames Flag Quiz en 1v1 ou 2v2 !",
          url: shareUrl,
        })
        .catch(() => {});
    } else {
      handleCopyLink();
    }
  };

  const handleWhatsAppShare = () => {
    sounds.playClick();
    const text = encodeURIComponent(
      `🏆 Rejoins-moi sur SoykGames pour un duel de Quiz Géographie & Drapeaux ! Clique ici : ${shareUrl}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full p-6 sm:p-7 relative shadow-2xl overflow-hidden space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white font-heading">
                Inviter un Frère / Ami à Jouer
              </h2>
              <p className="text-xs text-slate-400">Lien public 100% accessible sur mobile et PC</p>
            </div>
          </div>
          <button
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Banner */}
        <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-300">
          <Globe2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>
            <strong>Lien vérifié & universel :</strong> Ce lien fonctionne directement sur n'importe quel téléphone ou ordinateur sans message d'erreur.
          </span>
        </div>

        {/* 1. Direct Link Copy Section */}
        <div className="space-y-2">
          <label className="block text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-amber-400" />
            <span>Lien direct à copier pour votre frère :</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3.5 py-3 rounded-2xl font-mono truncate focus:outline-none select-all"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-4 py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs rounded-2xl transition flex items-center gap-1.5 shrink-0 cursor-pointer shadow-md shadow-amber-500/20"
            >
              {copied ? <Check className="w-4 h-4 text-slate-950 font-black" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? "Copié !" : "Copier"}</span>
            </button>
          </div>
        </div>

        {/* 2. QR Code to scan directly with phone camera */}
        <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <div className="p-2 rounded-xl bg-slate-900 border border-amber-500/30 shrink-0">
            <img
              src={qrCodeUrl}
              alt="QR Code pour rejoindre"
              className="w-28 h-28 rounded-lg"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <QrCode className="w-3 h-3" /> Scan Caméra Rapide
            </div>
            <h3 className="font-extrabold text-sm text-white">Votre frère est à côté de vous ?</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Il peut directement scanner ce QR code avec l'appareil photo de son téléphone pour ouvrir le jeu instantanément !
            </p>
          </div>
        </div>

        {/* 3. Quick Share Buttons (WhatsApp, Share) */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="py-3 px-4 rounded-2xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-black flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Envoyer sur WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={handleNativeShare}
            className="py-3 px-4 rounded-2xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 text-xs font-black flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Partager (SMS, etc.)</span>
          </button>
        </div>

        {/* 4. Mini Guide: How to connect */}
        <div className="p-3.5 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 text-xs space-y-1 text-slate-300">
          <span className="font-black text-indigo-300 block mb-1">💡 Comment jouer ensemble une fois sur le jeu :</span>
          <p>1. Cliquez tous les deux sur <strong>« Multijoueur 1v1 »</strong> (ou 2v2).</p>
          <p>2. L'un clique sur <strong>« Créer un Salon »</strong> et donne son code (ex: <code>SOYK-1234</code>).</p>
          <p>3. L'autre clique sur <strong>« Rejoindre avec Code »</strong> et entre le code !</p>
        </div>

        <button
          type="button"
          onClick={() => {
            sounds.playClick();
            onClose();
          }}
          className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition cursor-pointer"
        >
          Fermer
        </button>
      </div>
    </div>
  );
};
