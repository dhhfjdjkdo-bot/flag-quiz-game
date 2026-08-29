import React, { useState, useEffect } from "react";
import { Globe, Compass, Sparkles, ShieldCheck, Flag, Award, Zap } from "lucide-react";
import { WORLD_COUNTRIES } from "../data/allWorldCountries";

interface LoadingScreenProps {
  onLoaded: () => void;
}

const LOADING_STEPS = [
  "Initialisation de l'Atlas des 198 nations du monde...",
  "Calibration des drapeaux HD, capitales & monuments...",
  "Synchronisation des Grands Empires & données géographiques...",
  "Génération du moteur infini multi-salons (Niveaux 1, 2, 3...)...",
  "Prêt ! Entrée dans l'arène SoykGames...",
];

const GEO_TIPS = [
  "💡 Le Danemark possède le plus ancien drapeau national encore utilisé sans interruption (Dannebrog).",
  "🌍 Le fleuve Congo est le plus profond de la Terre, dépassant 220 mètres de profondeur.",
  "🏔️ Le mont Everest (8 848 m) se situe sur la frontière exacte entre le Népal et la Chine.",
  "🗺️ La Russie s'étend sur plus de 17 millions de km² et traverse 11 fuseaux horaires.",
  "🏛️ L'Empire mongol a été le plus vaste empire contigu de toute l'histoire humaine (33 millions de km²).",
  "🗽 La statue de la Liberté a été conçue par le sculpteur français Auguste Bartholdi et l'ingénieur Gustave Eiffel.",
  "🕌 La Grande Mosquée de Djenné au Mali est le plus grand édifice en terre crue (banco) au monde.",
];

// Sample 30 top flags for the animated ribbon
const DISPLAY_FLAGS = WORLD_COUNTRIES.slice(0, 32);

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onLoaded }) => {
  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onLoaded();
          }, 400);
          return 100;
        }
        const next = prev + Math.floor(Math.random() * 16) + 7;
        return next > 100 ? 100 : next;
      });
    }, 140);

    return () => clearInterval(interval);
  }, [onLoaded]);

  useEffect(() => {
    if (progress < 25) setStepIndex(0);
    else if (progress < 50) setStepIndex(1);
    else if (progress < 75) setStepIndex(2);
    else if (progress < 95) setStepIndex(3);
    else setStepIndex(4);
  }, [progress]);

  useEffect(() => {
    const tipInterval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % GEO_TIPS.length);
    }, 2200);
    return () => clearInterval(tipInterval);
  }, []);

  return (
    <div
      id="game-loading-screen"
      className="fixed inset-0 z-[100] bg-game-blue-gradient flex flex-col items-center justify-between p-4 sm:p-6 text-white overflow-hidden select-none"
    >
      {/* Background Animated Flag Wall - Top Ribbon (Sliding Left) */}
      <div className="w-full overflow-hidden opacity-30 pt-2 pointer-events-none">
        <div className="flex items-center gap-3 animate-marquee whitespace-nowrap">
          {DISPLAY_FLAGS.map((c, i) => (
            <div
              key={`flag_top_${c.code}_${i}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#142d68]/80 border border-white/20 shadow-md backdrop-blur-sm"
            >
              <img
                src={`https://flagcdn.com/w40/${c.code}.png`}
                alt={c.name}
                className="w-5 h-3.5 object-cover rounded shadow"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
              <span className="text-xs font-bold text-sky-100">{c.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Center Hero Card */}
      <div className="w-full max-w-lg flex flex-col items-center text-center space-y-6 relative z-10 my-auto py-2">
        {/* Animated 3D Logo Emblem with World Flags orbiting */}
        <div className="relative">
          {/* Outer glowing aura */}
          <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500 via-blue-500 to-amber-400 rounded-full blur-xl opacity-60 animate-pulse" />

          {/* 3D Crest Badge */}
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-b from-[#1e459c] via-[#10296b] to-[#0a1840] border-3 border-amber-400/90 p-1 shadow-2xl flex items-center justify-center">
            {/* Glossy overlay */}
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/20 rounded-t-3xl pointer-events-none" />

            <div className="w-full h-full rounded-2xl bg-gradient-to-b from-[#0e2154] to-[#06102b] flex flex-col items-center justify-center relative overflow-hidden border border-cyan-400/30">
              <Globe
                className="w-14 h-14 sm:w-16 sm:h-16 text-cyan-300 animate-spin drop-shadow-md"
                style={{ animationDuration: "14s" }}
              />
              <Compass className="w-7 h-7 text-amber-400 absolute bottom-2 right-2 animate-bounce drop-shadow" />
              <div className="absolute top-1 left-2 text-[10px] font-black text-amber-300 flex items-center gap-0.5">
                <Sparkles className="w-2.5 h-2.5" />
                SOYK
              </div>
            </div>
          </div>

          {/* 198 Countries Badge */}
          <div className="absolute -bottom-3 -right-3 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-[11px] font-black tracking-widest uppercase flex items-center gap-1 shadow-lg border-2 border-white">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-950" />
            198 PAYS
          </div>
        </div>

        {/* Title & Brand */}
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white flex items-center justify-center gap-2 drop-shadow-md">
            <span>SOYK</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300 font-extrabold">
              GÉO QUIZ
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-sky-200 uppercase tracking-widest font-extrabold flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Drapeaux • Capitales • Monuments • Empires
          </p>
        </div>

        {/* Dynamic Progress Bar & Status */}
        <div className="w-full space-y-2.5 bg-[#0b1c48]/90 p-4 rounded-3xl border border-sky-400/30 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-sky-200 px-1">
            <span className="truncate pr-2 text-sky-100 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
              {LOADING_STEPS[stepIndex]}
            </span>
            <span className="font-mono font-black text-amber-300 text-sm">{progress}%</span>
          </div>

          {/* Progress Bar with 3D Gloss */}
          <div className="w-full h-3.5 sm:h-4 bg-[#061130] rounded-full p-0.5 border border-sky-500/40 overflow-hidden shadow-inner relative">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-amber-400 rounded-full transition-all duration-200 shadow-lg shadow-cyan-400/50 relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/30 rounded-t-full pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Geography Anecdote Ticker */}
        <div className="w-full p-3.5 sm:p-4 rounded-2xl bg-[#0f245c]/80 border border-sky-400/20 text-xs sm:text-sm text-sky-100 text-left transition-all min-h-[68px] flex items-center shadow-lg backdrop-blur-sm">
          <p className="leading-relaxed font-medium">{GEO_TIPS[tipIndex]}</p>
        </div>
      </div>

      {/* Bottom Ribbon (Sliding Right) */}
      <div className="w-full overflow-hidden opacity-30 pb-2 pointer-events-none">
        <div className="flex items-center gap-3 animate-marquee-reverse whitespace-nowrap">
          {DISPLAY_FLAGS.slice().reverse().map((c, i) => (
            <div
              key={`flag_bot_${c.code}_${i}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#142d68]/80 border border-white/20 shadow-md backdrop-blur-sm"
            >
              <img
                src={`https://flagcdn.com/w40/${c.code}.png`}
                alt={c.name}
                className="w-5 h-3.5 object-cover rounded shadow"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
              <span className="text-xs font-bold text-sky-100">{c.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Studio footer */}
      <div className="text-[11px] text-sky-300 font-bold tracking-wide pb-1 text-center">
        Propulsé par SoykGames • 198 Drapeaux & Données Certifiées • Niveaux Infinis
      </div>
    </div>
  );
};
