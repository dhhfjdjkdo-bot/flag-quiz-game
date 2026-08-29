import React, { useState, useRef, useEffect } from "react";
import { UserAccount } from "../types";
import { calculateLevel } from "../utils/storage";
import { sounds } from "../utils/sound";
import { useTranslation, SUPPORTED_LANGUAGES } from "../utils/i18n";
import {
  Settings,
  Star,
  Plus,
  Volume2,
  VolumeX,
  Music,
  Languages,
  Crown,
  Heart,
  MoreVertical,
  Maximize2,
  Minimize2,
} from "lucide-react";

interface NavbarProps {
  user: UserAccount;
  onOpenProfile: () => void;
  onOpenLeaderboard: () => void;
  onOpenEmpiresGuide: () => void;
  onOpenWorldMap: () => void;
  onOpenDailyStreak?: () => void;
  onOpenFlagWordle?: () => void;
  onOpenSprint60s?: () => void;
  onOpenHigherLower?: () => void;
  onOpenShare: () => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  onOpenCoinShop: () => void;
  onOpenVip?: () => void;
  onOpenDonation?: () => void;
  currentView: "home" | "lobby" | "game" | "summary";
  onGoHome: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isOffline: boolean;
  onToggleOffline: () => void;
  dailyStreak?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onOpenProfile,
  onOpenWorldMap,
  onOpenDailyStreak,
  onOpenCoinShop,
  onOpenVip,
  onOpenDonation,
  onGoHome,
  isMuted,
  onToggleMute,
  dailyStreak = 1,
}) => {
  const { t, language, setLanguage } = useTranslation();
  const { level } = calculateLevel(user.xp);
  const starsCount = user.stars ?? 145;
  const coinsCount = user.infiniteCoins || user.isVip ? "♾️" : (user.coins ?? 750);

  const [isMusicActive, setIsMusicActive] = useState(!sounds.isMusicMuted);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);

  // Monitor fullscreen change
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    sounds.playClick();
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        } else if ((document.documentElement as any).webkitRequestFullscreen) {
          await (document.documentElement as any).webkitRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
        }
      }
    } catch (e) {
      console.log("Fullscreen request error:", e);
    }
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setShowMobileMenu(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setShowLangMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Extract flag or country representation
  const countryFlag = user.countryCode
    ? `https://flagcdn.com/w40/${user.countryCode.toLowerCase()}.png`
    : null;

  return (
    <header className="sticky top-0 z-40 bg-[#071333]/95 backdrop-blur-xl border-b border-blue-500/30 px-2 sm:px-4 py-2 shadow-2xl transition-all w-full max-w-[100vw] overflow-x-hidden">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-1.5 sm:gap-2">
        {/* Left: Settings Button + App Logo */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Settings / Profile Button */}
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              onOpenProfile();
            }}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-b from-[#244da0] to-[#122b68] hover:from-[#2e5fc4] hover:to-[#173785] border border-blue-400/50 flex items-center justify-center text-white shadow-md cursor-pointer transition hover:scale-105 active:scale-95 shrink-0"
            title={t("settings", "Paramètres & Profil")}
          >
            <Settings className="w-4 h-4 text-sky-200" />
          </button>

          {/* Logo & Brand */}
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              onGoHome();
            }}
            className="flex items-center gap-1.5 text-left group focus:outline-none cursor-pointer shrink-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-all border border-amber-400/40 bg-slate-950 flex items-center justify-center shrink-0">
              <img
                src="/src/assets/images/soykgames_app_icon_1787844630515.jpg"
                alt="SoykGames"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex items-center gap-1">
              <span className="font-black text-sm sm:text-base md:text-lg tracking-tight bg-gradient-to-r from-amber-300 via-yellow-200 to-sky-300 bg-clip-text text-transparent drop-shadow-sm font-heading whitespace-nowrap">
                SoykGames
              </span>
              <span className="hidden md:inline text-[9px] uppercase font-black px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
                198
              </span>
            </div>
          </button>
        </div>

        {/* Right: Stats & Action Buttons (Adaptive layout for Mobile, Tablet & PC) */}
        <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 shrink-0">
          {/* Daily Streak Flame Counter (Visible on md+) */}
          {onOpenDailyStreak && (
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onOpenDailyStreak();
              }}
              className="hidden md:flex items-center gap-1 px-2 py-1 rounded-xl bg-gradient-to-r from-amber-500/30 to-orange-600/30 border border-amber-400/60 shadow text-amber-300 hover:scale-105 active:scale-95 transition cursor-pointer"
              title={`Série Quotidienne : ${dailyStreak} jours`}
            >
              <span className="text-xs">🔥</span>
              <span className="text-xs font-black font-mono-stat text-amber-200">
                {dailyStreak}j
              </span>
            </button>
          )}

          {/* Stars (Score) Pill (Visible on lg+) */}
          <div className="hidden lg:flex items-center gap-1 px-2.5 py-1 rounded-xl bg-gradient-to-b from-[#18397a] to-[#0c204d] border border-blue-400/50 shadow">
            <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            <span className="text-xs font-black text-white font-mono-stat">
              {starsCount}
            </span>
          </div>

          {/* Gold Coins Pill with (+) Button (Always visible on all screens) */}
          <div className="flex items-center gap-1 pl-1.5 sm:pl-2 pr-1 py-1 rounded-xl bg-gradient-to-b from-[#18397a] to-[#0c204d] border border-amber-400/50 shadow shrink-0">
            <span className="text-xs">🪙</span>
            <span className="text-[11px] sm:text-xs font-black text-amber-300 font-mono-stat mr-0.5">
              {coinsCount}
            </span>
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onOpenCoinShop();
              }}
              className="w-4 h-4 sm:w-5 sm:h-5 rounded-md game-btn-3d-green flex items-center justify-center text-white cursor-pointer hover:scale-110 active:scale-95 transition shadow"
              title={t("getCoins", "Obtenir des pièces d'or")}
            >
              <Plus className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[3]" />
            </button>
          </div>

          {/* VIP Pass Button (Always visible) */}
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              if (onOpenVip) onOpenVip();
            }}
            className={`flex items-center gap-1 px-1.5 sm:px-2 py-1 rounded-xl border transition cursor-pointer hover:scale-105 active:scale-95 shadow shrink-0 ${
              user.isVip
                ? "bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 border-amber-300 text-slate-950 font-black"
                : "bg-gradient-to-r from-amber-950/80 to-yellow-950/80 border-amber-400/80 text-amber-300 font-black"
            }`}
            title="Pass VIP Royal"
          >
            <Crown className={`w-3 h-3 ${user.isVip ? "text-slate-950" : "text-amber-400"}`} />
            <span className="text-[9px] sm:text-xs font-black uppercase whitespace-nowrap">
              {user.isVip ? "VIP" : "VIP 1€"}
            </span>
          </button>

          {/* Donation Button (Always visible on all screens: mobile, tablet & desktop) */}
          {onOpenDonation && (
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onOpenDonation();
              }}
              className="flex items-center gap-1 px-1.5 sm:px-2.5 py-1 rounded-xl bg-gradient-to-r from-pink-900/90 via-rose-900/90 to-pink-950/90 border-2 border-pink-400/80 text-pink-200 font-black transition cursor-pointer hover:scale-105 active:scale-95 shadow-md shadow-pink-500/20 shrink-0"
              title="Faire un don & Soutenir SoykGames"
            >
              <Heart className="w-3 h-3 text-pink-400 fill-pink-400 shrink-0" />
              <span className="text-[10px] sm:text-xs font-black uppercase whitespace-nowrap">
                Don 💖
              </span>
            </button>
          )}

          {/* Fullscreen Button (Hide website / browser bar on Desktop, Tablet & Mobile) */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="flex p-1.5 sm:px-2.5 sm:py-1 rounded-xl bg-gradient-to-b from-[#18397a] to-[#0c204d] hover:from-[#234f9e] hover:to-[#122b63] text-cyan-300 hover:text-white border border-cyan-400/50 shadow-md transition cursor-pointer hover:scale-105 active:scale-95 shrink-0 items-center gap-1"
            title={isFullscreen ? "Quitter le plein écran" : "Mode Plein Écran (Masquer le navigateur / site)"}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5 text-cyan-300" />}
            <span className="hidden md:inline text-[11px] font-black uppercase text-cyan-200">
              {isFullscreen ? "Fenêtré" : "Plein Écran"}
            </span>
          </button>

          {/* SFX Toggle (Desktop & Tablet) */}
          <button
            type="button"
            onClick={() => {
              onToggleMute();
              sounds.playClick();
            }}
            className="hidden md:flex p-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 transition cursor-pointer shrink-0"
            title={isMuted ? "Activer les sons (SFX)" : "Couper les sons (SFX)"}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
          </button>

          {/* Music (BGM) Toggle (Desktop & Tablet) */}
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              const nextState = sounds.toggleMusic();
              setIsMusicActive(nextState);
            }}
            className={`hidden md:flex p-1.5 rounded-xl border transition cursor-pointer shrink-0 ${
              isMusicActive
                ? "bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-md"
                : "bg-slate-900/90 text-slate-500 border-slate-800"
            }`}
            title={isMusicActive ? "Musique activée (BGM)" : "Musique coupée (BGM)"}
          >
            <Music className={`w-3.5 h-3.5 ${isMusicActive ? "animate-pulse text-cyan-300" : ""}`} />
          </button>

          {/* Language Quick Switcher (Visible on sm+) */}
          <div className="relative hidden sm:block" ref={langMenuRef}>
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setShowLangMenu(!showLangMenu);
              }}
              className="p-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 transition cursor-pointer flex items-center gap-0.5 shrink-0"
              title={t("language", "Langue")}
            >
              <Languages className="w-3.5 h-3.5 text-amber-300" />
            </button>

            {showLangMenu && (
              <div className="absolute right-0 mt-2 w-44 bg-[#081538] border-2 border-blue-400/60 rounded-2xl shadow-2xl p-1.5 z-50 animate-fadeIn space-y-1">
                {SUPPORTED_LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setLanguage(l.code);
                      setShowLangMenu(false);
                    }}
                    className={`w-full px-2.5 py-1.5 rounded-xl text-left text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      language === l.code
                        ? "bg-amber-400 text-slate-950 font-black"
                        : "text-sky-200 hover:bg-blue-900/60 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{l.flag}</span>
                      <span>{l.nativeName}</span>
                    </span>
                    {language === l.code && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Account / Avatar Pill */}
          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              onOpenProfile();
            }}
            className="flex items-center gap-1 sm:gap-1.5 pl-1 sm:pl-1.5 pr-1 sm:pr-2 py-0.5 sm:py-1 rounded-xl bg-gradient-to-r from-blue-950 to-slate-950 border border-amber-500/30 hover:border-amber-400/60 transition shadow group cursor-pointer shrink-0"
            title={`${user.pseudo} • ${user.country}`}
          >
            <div className="relative flex items-center">
              <span className="text-base sm:text-lg group-hover:scale-110 transition-transform inline-block">
                {user.avatar}
              </span>
              <span className="absolute -bottom-1 -right-1 bg-amber-500 text-slate-950 font-black text-[7px] px-0.5 rounded-full border border-slate-950">
                {level}
              </span>
            </div>

            <div className="hidden xl:flex flex-col text-left">
              <span className="font-extrabold text-xs text-white group-hover:text-amber-300 transition-colors leading-tight truncate max-w-[80px]">
                {user.pseudo}
              </span>
            </div>
          </button>

          {/* Mobile Quick Drawer Trigger (Visible only on <sm screens) */}
          <div className="relative sm:hidden" ref={mobileMenuRef}>
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setShowMobileMenu(!showMobileMenu);
              }}
              className="w-7 h-7 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer shrink-0"
              title="Menu Options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMobileMenu && (
              <div className="absolute right-0 mt-2 w-52 bg-[#081538]/98 backdrop-blur-2xl border-2 border-blue-400/60 rounded-2xl shadow-2xl p-2 z-50 animate-fadeIn space-y-1.5 text-xs">
                {/* Fullscreen Button Mobile */}
                <button
                  type="button"
                  onClick={() => {
                    toggleFullscreen();
                    setShowMobileMenu(false);
                  }}
                  className="w-full px-2.5 py-2 rounded-xl bg-gradient-to-r from-[#18397a] to-[#0c204d] border border-cyan-400/50 text-cyan-300 font-bold flex items-center gap-2 hover:text-white transition"
                >
                  {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5 text-cyan-300" />}
                  <span>{isFullscreen ? "Quitter Plein Écran" : "Activer Plein Écran 📱"}</span>
                </button>

                {/* Donation Quick Button */}
                {onOpenDonation && (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setShowMobileMenu(false);
                      onOpenDonation();
                    }}
                    className="w-full px-2.5 py-2 rounded-xl bg-gradient-to-r from-pink-950 to-rose-950 border border-pink-500/50 text-pink-200 font-bold flex items-center gap-2 hover:border-pink-400 transition"
                  >
                    <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400" />
                    <span>Faire un Don 💖</span>
                  </button>
                )}

                {/* Daily Streak */}
                {onOpenDailyStreak && (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setShowMobileMenu(false);
                      onOpenDailyStreak();
                    }}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-amber-300 font-bold flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <span>🔥</span>
                      <span>Série Quotidienne</span>
                    </span>
                    <span className="font-mono-stat font-black text-amber-200">{dailyStreak}j</span>
                  </button>
                )}

                {/* Sound & Music Controls */}
                <div className="grid grid-cols-2 gap-1 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      onToggleMute();
                    }}
                    className="px-2 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 flex items-center justify-center gap-1.5 text-[11px] font-bold"
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
                    <span>SFX</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      const nextState = sounds.toggleMusic();
                      setIsMusicActive(nextState);
                    }}
                    className={`px-2 py-1.5 rounded-xl border flex items-center justify-center gap-1.5 text-[11px] font-bold ${
                      isMusicActive ? "bg-cyan-500/20 text-cyan-300 border-cyan-400/50" : "bg-slate-900 text-slate-500 border-slate-800"
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    <span>Musique</span>
                  </button>
                </div>

                {/* Language Switcher Section in Mobile Menu */}
                <div className="pt-1 border-t border-slate-800">
                  <div className="text-[10px] uppercase font-black text-slate-400 px-1 mb-1">
                    Langue du Jeu
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          setLanguage(l.code);
                          setShowMobileMenu(false);
                        }}
                        className={`p-1 rounded-lg text-center font-bold text-[11px] border transition ${
                          language === l.code
                            ? "bg-amber-400 text-slate-950 border-amber-300 font-black"
                            : "bg-slate-900 text-slate-300 border-slate-800"
                        }`}
                      >
                        {l.flag} {l.code.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

