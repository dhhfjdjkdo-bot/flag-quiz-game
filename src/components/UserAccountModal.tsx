import React, { useState, useEffect, useMemo } from "react";
import { UserAccount } from "../types";
import { AVAILABLE_AVATARS, AVAILABLE_TITLES, calculateLevel, saveUser, logoutUserSession } from "../utils/storage";
import { signOutReal, syncUserProfileToFirestore } from "../utils/firebaseAuth";
import { sounds } from "../utils/sound";
import { WORLD_COUNTRIES } from "../data/allWorldCountries";
import { useTranslation, SUPPORTED_LANGUAGES } from "../utils/i18n";
import { getLocalizedCountryName, getLocalizedCapitalName, getLocalizedContinent } from "../data/countryTranslations";
import {
  X,
  Check,
  User,
  Globe,
  ShieldAlert,
  LogOut,
  LogIn,
  Search,
  Volume2,
  VolumeX,
  Music,
  Sliders,
  Languages,
} from "lucide-react";

interface UserAccountModalProps {
  user: UserAccount;
  onUpdateUser: (updated: UserAccount) => void;
  onClose: () => void;
  onOpenAuth?: () => void;
  onOpenAdmin?: () => void;
}

export const UserAccountModal: React.FC<UserAccountModalProps> = ({
  user,
  onUpdateUser,
  onClose,
  onOpenAuth,
  onOpenAdmin,
}) => {
  const { t, language, setLanguage } = useTranslation();

  const [activeTab, setActiveTab] = useState<"profile" | "country" | "settings">("profile");

  const [pseudo, setPseudo] = useState(user.pseudo);
  const [avatar, setAvatar] = useState(user.avatar);
  const [title, setTitle] = useState(user.title);
  const [country, setCountry] = useState(user.country || "France 🇫🇷");
  const [countryCode, setCountryCode] = useState(user.countryCode || "fr");
  const [countrySearch, setCountrySearch] = useState("");
  const [continentFilter, setContinentFilter] = useState<string>("all");

  const [soundEnabled, setSoundEnabled] = useState(!sounds.isMuted);
  const [musicEnabled, setMusicEnabled] = useState(!sounds.isMusicMuted);
  const [musicVol, setMusicVol] = useState(Math.round(sounds.musicVolume * 100));

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isCheckingPseudo, setIsCheckingPseudo] = useState(false);
  const [isPseudoAvailable, setIsPseudoAvailable] = useState(true);

  // Filter 198 countries with translated names and capitals
  const filteredCountries = useMemo(() => {
    return WORLD_COUNTRIES.filter((c) => {
      const localizedName = getLocalizedCountryName(c.code, c.name, language);
      const localizedCap = getLocalizedCapitalName(c.code, c.capital, language);
      const matchSearch =
        c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
        localizedName.toLowerCase().includes(countrySearch.toLowerCase()) ||
        c.capital.toLowerCase().includes(countrySearch.toLowerCase()) ||
        localizedCap.toLowerCase().includes(countrySearch.toLowerCase()) ||
        c.code.toLowerCase().includes(countrySearch.toLowerCase());
      const matchContinent = continentFilter === "all" || c.continent === continentFilter;
      return matchSearch && matchContinent;
    });
  }, [countrySearch, continentFilter, language]);

  useEffect(() => {
    if (!pseudo.trim() || pseudo.trim().toLowerCase() === user.pseudo.toLowerCase()) {
      setIsPseudoAvailable(true);
      setErrorMsg("");
      return;
    }

    if (pseudo.trim().length < 2) {
      setIsPseudoAvailable(false);
      setErrorMsg(t("pseudoMinLength", "Le nom d'utilisateur doit contenir au moins 2 caractères."));
      return;
    }

    setIsCheckingPseudo(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/auth/check-pseudo?pseudo=${encodeURIComponent(pseudo.trim())}&email=${encodeURIComponent(
            user.email || ""
          )}`
        );
        const data = await res.json();
        if (data.available) {
          setIsPseudoAvailable(true);
          setErrorMsg("");
        } else {
          setIsPseudoAvailable(false);
          setErrorMsg(data.error || t("pseudoTaken", "Ce nom d'utilisateur est déjà pris."));
        }
      } catch {
        setIsPseudoAvailable(true);
      } finally {
        setIsCheckingPseudo(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [pseudo, user.email, user.pseudo, t]);

  const { level, currentXp, nextLevelXp, progress } = calculateLevel(user.xp);
  const accuracy =
    user.totalAnswersCount > 0
      ? Math.round((user.correctAnswersCount / user.totalAnswersCount) * 100)
      : 0;

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pseudo.trim()) return;

    if (!isPseudoAvailable) {
      setErrorMsg(t("chooseAvailablePseudo", "Veuillez choisir un nom d'utilisateur disponible."));
      return;
    }

    sounds.playClick();
    const updated: UserAccount = {
      ...user,
      pseudo: pseudo.trim(),
      avatar,
      title,
      country,
      countryCode,
      language,
      soundEnabled,
      musicEnabled,
      musicVolume: musicVol / 100,
    };

    sounds.setSoundMuted(!soundEnabled);
    sounds.setMusicMuted(!musicEnabled);
    sounds.setMusicVolume(musicVol / 100);

    onUpdateUser(updated);
    saveUser(updated);
    syncUserProfileToFirestore(updated);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 800);
  };

  const handleSelectCountry = (c: { name: string; flagEmoji: string; code: string }) => {
    sounds.playClick();
    const locName = getLocalizedCountryName(c.code, c.name, language);
    setCountry(`${locName} ${c.flagEmoji}`);
    setCountryCode(c.code);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-gradient-to-b from-[#122858] via-[#0b1b42] to-[#06112e] border-2 border-sky-400/50 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl relative text-slate-100 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-blue-500/20 flex items-center justify-between bg-[#081538]/90">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border-2 border-amber-400/50 flex items-center justify-center text-2xl shadow-md">
              {avatar}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-lg text-white font-heading">{t("profile", "Profil & Paramètres")}</h2>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/30 text-sky-200 border border-blue-400/40 font-bold">
                  {country}
                </span>
              </div>
              <p className="text-xs text-sky-300">
                {t("appSubtitle", "Quiz Géographie & Atlas Mondial")}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="p-2 rounded-2xl text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer border border-transparent hover:border-white/20"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-3 bg-[#071330] border-b border-blue-500/20 text-xs font-black">
          <button
            onClick={() => {
              sounds.playClick();
              setActiveTab("profile");
            }}
            className={`py-3 px-2 flex items-center justify-center gap-1.5 transition cursor-pointer border-b-2 ${
              activeTab === "profile"
                ? "border-amber-400 text-amber-300 bg-blue-900/30"
                : "border-transparent text-sky-200 hover:text-white hover:bg-white/5"
            }`}
          >
            <User className="w-4 h-4" />
            <span>{t("profile", "Profil")}</span>
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              setActiveTab("country");
            }}
            className={`py-3 px-2 flex items-center justify-center gap-1.5 transition cursor-pointer border-b-2 ${
              activeTab === "country"
                ? "border-cyan-400 text-cyan-300 bg-blue-900/30"
                : "border-transparent text-sky-200 hover:text-white hover:bg-white/5"
            }`}
          >
            <Globe className="w-4 h-4 text-cyan-400" />
            <span>{t("atlas198", "198 Pays")}</span>
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              setActiveTab("settings");
            }}
            className={`py-3 px-2 flex items-center justify-center gap-1.5 transition cursor-pointer border-b-2 ${
              activeTab === "settings"
                ? "border-emerald-400 text-emerald-300 bg-blue-900/30"
                : "border-transparent text-sky-200 hover:text-white hover:bg-white/5"
            }`}
          >
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>{t("settings", "Paramètres")}</span>
          </button>
        </div>

        {/* Content Scrollable */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {/* ==================== TAB 1: PROFIL ==================== */}
          {activeTab === "profile" && (
            <div className="space-y-4">
              {/* Stats Overview Card */}
              <div className="bg-[#09193d]/90 border border-blue-400/30 rounded-2xl p-4 shadow-lg">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                      {t("level", "Niveau")} {level}
                    </span>
                    <p className="text-sm font-bold text-sky-100">{title}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-sky-300">{user.xp} XP total</span>
                    <p className="text-xs font-black text-amber-300">
                      {currentXp} / {nextLevelXp} XP (Niv {level + 1})
                    </p>
                  </div>
                </div>

                {/* Level Bar */}
                <div className="w-full bg-[#06112c] h-2.5 rounded-full overflow-hidden mb-3 border border-blue-500/30 p-0.5">
                  <div
                    className="bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                {/* 4 Stats Chips */}
                <div className="grid grid-cols-4 gap-2 text-center pt-2 border-t border-blue-400/20">
                  <div className="p-2 rounded-xl bg-[#061432]">
                    <span className="text-[10px] text-sky-300 uppercase font-bold">{t("wins", "Victoires")}</span>
                    <p className="text-base font-black text-amber-400">{user.totalWins}</p>
                  </div>
                  <div className="p-2 rounded-xl bg-[#061432]">
                    <span className="text-[10px] text-sky-300 uppercase font-bold">{t("matches", "Parties")}</span>
                    <p className="text-base font-black text-white">{user.totalMatches}</p>
                  </div>
                  <div className="p-2 rounded-xl bg-[#061432]">
                    <span className="text-[10px] text-sky-300 uppercase font-bold">{t("accuracy", "Précision")}</span>
                    <p className="text-base font-black text-emerald-400">{accuracy}%</p>
                  </div>
                  <div className="p-2 rounded-xl bg-[#061432]">
                    <span className="text-[10px] text-sky-300 uppercase font-bold">{t("maxCombo", "Combo Max")}</span>
                    <p className="text-base font-black text-orange-400">x{user.highestStreak}</p>
                  </div>
                </div>
              </div>

              {/* Pseudo Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-black uppercase tracking-wider text-sky-200">
                    {t("userPseudo", "Nom d'utilisateur")}
                  </label>
                  {isCheckingPseudo ? (
                    <span className="text-[10px] text-amber-400 animate-pulse font-medium">{t("checking", "Vérification...")}</span>
                  ) : !isPseudoAvailable ? (
                    <span className="text-[10px] text-rose-400 font-bold">{t("nameTaken", "Nom déjà pris !")}</span>
                  ) : pseudo.trim() && pseudo.trim() !== user.pseudo ? (
                    <span className="text-[10px] text-emerald-400 font-bold">✓ {t("available", "Disponible")}</span>
                  ) : null}
                </div>
                <input
                  type="text"
                  value={pseudo}
                  maxLength={24}
                  onChange={(e) => setPseudo(e.target.value)}
                  className={`w-full bg-[#06112c] border rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 transition ${
                    !isPseudoAvailable
                      ? "border-rose-500 ring-1 ring-rose-500"
                      : "border-blue-400/40 focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                  }`}
                  placeholder={t("userPseudo", "Nom d'utilisateur")}
                  required
                />
                {errorMsg && <p className="text-xs text-rose-400 mt-1 font-medium">{errorMsg}</p>}
              </div>

              {/* Avatar Selector */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-sky-200 mb-1.5">
                  {t("chooseAvatar", "Choisir un Avatar")}
                </label>
                <div className="grid grid-cols-8 gap-2">
                  {AVAILABLE_AVATARS.map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setAvatar(av);
                      }}
                      className={`h-11 rounded-2xl flex items-center justify-center text-xl transition border cursor-pointer ${
                        avatar === av
                          ? "bg-amber-500/25 border-amber-400 scale-105 shadow-md shadow-amber-400/30"
                          : "bg-[#06112c] border-blue-500/20 hover:border-blue-400/60"
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title Selector */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-sky-200 mb-1.5">
                  {t("honorTitle", "Titre honorifique")}
                </label>
                <select
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#06112c] border border-blue-400/40 focus:border-amber-400 rounded-2xl px-4 py-3 text-sm text-white transition cursor-pointer"
                >
                  {AVAILABLE_TITLES.map((tItem) => (
                    <option key={tItem} value={tItem} className="bg-[#0b1b42] text-white">
                      {tItem}
                    </option>
                  ))}
                </select>
              </div>

              {/* Account Status / Auth Switch */}
              <div className="p-3.5 rounded-2xl bg-[#06112c]/90 border border-blue-400/30 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-200">{t("accountState", "État du Compte")} :</span>
                  <span className="text-xs font-black text-amber-300 font-mono">
                    {user.email || t("guestAccount", "Compte Invité")}
                  </span>
                </div>

                <div className="flex gap-2">
                  {onOpenAuth && (
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        onClose();
                        onOpenAuth();
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-400/40 text-indigo-200 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>{user.email ? t("switchAccount", "Changer de Compte") : `${t("login", "Connexion")} / ${t("signup", "Inscription")}`}</span>
                    </button>
                  )}

                  {/* Admin button ONLY visible to verified founder and platform admin accounts */}
                  {(user.role === "admin" || user.email === "dhhfjdjkdo@gmail.com" || user.email === "admin@soykgames.com") && onOpenAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        onClose();
                        onOpenAdmin();
                      }}
                      className="py-2.5 px-3 rounded-xl bg-rose-600/25 hover:bg-rose-600/45 border border-rose-400/40 text-rose-300 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                      title={t("adminPanel", "Panneau d'Administration")}
                    >
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                      <span>Admin</span>
                    </button>
                  )}

                  {user.email && (
                    <button
                      type="button"
                      onClick={async () => {
                        sounds.playClick();
                        await signOutReal();
                        const guest = logoutUserSession();
                        onUpdateUser(guest);
                        onClose();
                      }}
                      className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition cursor-pointer"
                      title={t("logout", "Déconnexion")}
                    >
                      <LogOut className="w-4 h-4 text-rose-400" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 2: SELECTION 198 PAYS ==================== */}
          {activeTab === "country" && (
            <div className="space-y-3.5">
              {/* Selected Current Country Banner */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-900/60 to-cyan-900/60 border-2 border-cyan-400/50 flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-9 rounded-lg overflow-hidden border border-white/40 shadow">
                    <img
                      src={`https://flagcdn.com/w80/${countryCode.toLowerCase()}.png`}
                      alt={country}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = "none";
                      }}
                    />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-black tracking-wider text-cyan-300 block">
                      {t("yourCountry", "Votre Pays de Représentation")}
                    </span>
                    <span className="text-base font-black text-white">{country}</span>
                  </div>
                </div>
                <div className="text-xs font-black text-emerald-400 bg-emerald-500/20 px-2.5 py-1 rounded-full border border-emerald-400/40">
                  ✓ {t("selected", "Sélectionné")}
                </div>
              </div>

              {/* Search input */}
              <div className="relative">
                <Search className="w-4 h-4 text-sky-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  placeholder={t("searchCountry", "Rechercher un pays...")}
                  className="w-full bg-[#06112c] border border-blue-400/40 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-sky-300/50 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {/* Continent Filter Chips */}
              <div className="flex flex-wrap gap-1.5">
                {["all", "Europe", "Asie", "Afrique", "Amériques", "Océanie"].map((cont) => {
                  const label = cont === "all" ? t("all", "Tous (198)") : getLocalizedContinent(cont, language);
                  return (
                    <button
                      key={cont}
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setContinentFilter(cont);
                      }}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition cursor-pointer border ${
                        continentFilter === cont
                          ? "bg-cyan-500 text-slate-950 border-cyan-300 shadow-md font-black"
                          : "bg-[#06112c] text-sky-200 border-blue-400/20 hover:border-blue-400"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* 198 Countries Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1">
                {filteredCountries.map((c) => {
                  const isSelected = countryCode.toLowerCase() === c.code.toLowerCase();
                  const localizedName = getLocalizedCountryName(c.code, c.name, language);
                  const localizedCapital = getLocalizedCapitalName(c.code, c.capital, language);
                  const localizedContinent = getLocalizedContinent(c.continent, language);
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleSelectCountry(c)}
                      className={`p-2.5 rounded-2xl border transition text-left flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? "bg-cyan-500/25 border-cyan-400 shadow-md scale-[1.01]"
                          : "bg-[#06112c] border-blue-500/20 hover:border-blue-400 hover:bg-[#0c1f4c]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={`https://flagcdn.com/w40/${c.code}.png`}
                          alt={localizedName}
                          className="w-7 h-5 object-cover rounded shadow border border-white/20"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = "none";
                          }}
                        />
                        <div>
                          <p className="text-xs font-bold text-white flex items-center gap-1">
                            <span>{localizedName}</span>
                            <span>{c.flagEmoji}</span>
                          </p>
                          <span className="text-[10px] text-sky-300">
                            {t("capitals", "Capitale")} : {localizedCapital} • {localizedContinent}
                          </span>
                        </div>
                      </div>

                      {isSelected && <Check className="w-4 h-4 text-cyan-300 font-bold" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== TAB 3: LANGUE & AUDIO SETTINGS ==================== */}
          {activeTab === "settings" && (
            <div className="space-y-4">
              {/* Language Selector */}
              <div className="p-4 rounded-2xl bg-[#09193d]/90 border border-blue-400/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Languages className="w-4 h-4 text-amber-400" />
                    <label className="text-xs font-black uppercase tracking-wider text-white">
                      {t("language", "Langue du Jeu")}
                    </label>
                  </div>
                  <span className="text-xs text-amber-300 font-bold">
                    {SUPPORTED_LANGUAGES.find((l) => l.code === language)?.nativeName}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {SUPPORTED_LANGUAGES.map((langItem) => {
                    const isCurrent = language === langItem.code;
                    return (
                      <button
                        key={langItem.code}
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          setLanguage(langItem.code);
                        }}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          isCurrent
                            ? "bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 border-white shadow-lg scale-105 font-black"
                            : "bg-[#06112c] text-sky-200 border-blue-400/30 hover:border-blue-400"
                        }`}
                      >
                        <span className="text-base">{langItem.flag}</span>
                        <span>{langItem.nativeName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sound & Music Controls */}
              <div className="p-4 rounded-2xl bg-[#09193d]/90 border border-blue-400/30 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                  {t("audioSettings", "Paramètres Audio & Musique")}
                </h3>

                {/* SFX Toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#06112c] border border-blue-500/20">
                  <div className="flex items-center gap-2.5">
                    {soundEnabled ? (
                      <Volume2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <VolumeX className="w-5 h-5 text-rose-400" />
                    )}
                    <div>
                      <p className="text-xs font-bold text-white">{t("soundEffects", "Effets Sonores (SFX)")}</p>
                      <p className="text-[10px] text-sky-300">{t("soundEffectsSub", "Bips de clic, réponses correctes, victoire")}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !soundEnabled;
                      setSoundEnabled(next);
                      sounds.setSoundMuted(!next);
                      if (next) sounds.playClick();
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer border ${
                      soundEnabled
                        ? "bg-emerald-400 text-slate-950 border-emerald-300 shadow"
                        : "bg-slate-800 text-slate-400 border-slate-700"
                    }`}
                  >
                    {soundEnabled ? t("enabled", "ACTIVÉ") : t("disabled", "DÉSACTIVÉ")}
                  </button>
                </div>

                {/* Background Music Toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#06112c] border border-blue-500/20">
                  <div className="flex items-center gap-2.5">
                    <Music className={`w-5 h-5 ${musicEnabled ? "text-cyan-400 animate-bounce" : "text-slate-500"}`} />
                    <div>
                      <p className="text-xs font-bold text-white">{t("backgroundMusic", "Musique d'Ambiance (BGM)")}</p>
                      <p className="text-[10px] text-sky-300">{t("bgmSub", "Bande-son aventure géographique")}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !musicEnabled;
                      setMusicEnabled(next);
                      sounds.setMusicMuted(!next);
                      sounds.playClick();
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer border ${
                      musicEnabled
                        ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 border-cyan-300 shadow"
                        : "bg-slate-800 text-slate-400 border-slate-700"
                    }`}
                  >
                    {musicEnabled ? t("enabled", "ACTIVÉ") : t("disabled", "DÉSACTIVÉ")}
                  </button>
                </div>

                {/* Music Volume Slider */}
                {musicEnabled && (
                  <div className="p-3 rounded-xl bg-[#06112c] border border-blue-500/20 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-sky-200">
                      <span>{t("musicVolume", "Volume de la Musique")}</span>
                      <span className="font-mono text-amber-300">{musicVol}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={musicVol}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setMusicVol(v);
                        sounds.setMusicVolume(v / 100);
                      }}
                      className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Submit Save Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleSave()}
              className="w-full py-3.5 rounded-2xl game-btn-3d-yellow text-slate-950 font-black text-sm uppercase tracking-wider transition cursor-pointer shadow-xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>{t("settingsSaved", "Modifications enregistrées avec succès !")}</span>
                </>
              ) : (
                <span>{t("saveSettings", "Enregistrer mon Profil & Mes Paramètres")}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
