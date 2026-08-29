import React, { useState, useMemo } from "react";
import { WORLD_COUNTRIES, DetailedCountry } from "../data/allWorldCountries";
import {
  X,
  Search,
  Globe,
  MapPin,
  Users,
  Maximize2,
  Compass,
  Mountain,
  Waves,
  Award,
  Play,
  ArrowLeft,
  BookOpen,
} from "lucide-react";

interface WorldMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartContinentQuiz?: (continent: string) => void;
}

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  isOpen,
  onClose,
  onStartContinentQuiz,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedContinent, setSelectedContinent] = useState<string>("Tous");
  const [selectedCountry, setSelectedCountry] = useState<DetailedCountry | null>(WORLD_COUNTRIES[0]);
  const [sortBy, setSortBy] = useState<"name" | "population" | "area">("name");
  const [mobileTab, setMobileTab] = useState<"list" | "detail">("list");

  const continents = ["Tous", "Europe", "Afrique", "Asie", "Amériques", "Océanie"];

  const filteredCountries = useMemo(() => {
    return WORLD_COUNTRIES.filter((country) => {
      const matchesContinent =
        selectedContinent === "Tous" || country.continent === selectedContinent;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        country.name.toLowerCase().includes(q) ||
        country.capital.toLowerCase().includes(q) ||
        country.code.toLowerCase().includes(q) ||
        (country.language && country.language.toLowerCase().includes(q));
      return matchesContinent && matchesSearch;
    }).sort((a, b) => {
      if (sortBy === "population") return b.population - a.population;
      if (sortBy === "area") return b.area - a.area;
      return a.name.localeCompare(b.name, "fr");
    });
  }, [searchQuery, selectedContinent, sortBy]);

  if (!isOpen) return null;

  return (
    <div
      id="world-map-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-200"
    >
      <div
        id="world-map-modal-container"
        className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-6xl h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-slate-800 bg-slate-900/95 sticky top-0 z-20 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0">
              <Globe className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black tracking-tight text-white font-heading">
                  Atlas des 198 Nations
                </h2>
                <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                  {WORLD_COUNTRIES.length} Pays
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 hidden sm:block">
                Explorez les 198 drapeaux officiels, capitales, populations, superficies et anecdotes.
              </p>
            </div>
          </div>

          <button
            id="close-world-map-btn"
            onClick={onClose}
            className="p-2 sm:p-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer border border-slate-700/60"
            title="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mobile View Toggle Bar (Only visible on small screens) */}
        <div className="lg:hidden flex items-center border-b border-slate-800 bg-slate-900 px-3 py-2 gap-2 shrink-0">
          <button
            onClick={() => setMobileTab("list")}
            className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              mobileTab === "list"
                ? "bg-blue-600 text-white shadow"
                : "bg-slate-800 text-slate-300 hover:text-white"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Liste ({filteredCountries.length})</span>
          </button>
          <button
            onClick={() => setMobileTab("detail")}
            className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
              mobileTab === "detail"
                ? "bg-blue-600 text-white shadow"
                : "bg-slate-800 text-slate-300 hover:text-white"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="truncate">Fiche : {selectedCountry?.name || "Détails"}</span>
          </button>
        </div>

        {/* Filter Bar & Search */}
        <div className="px-3 sm:px-6 py-2.5 border-b border-slate-800/80 bg-slate-900/60 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          {/* Continents Tabs */}
          <div className="flex flex-wrap items-center gap-1">
            {continents.map((continent) => {
              const count =
                continent === "Tous"
                  ? WORLD_COUNTRIES.length
                  : WORLD_COUNTRIES.filter((c) => c.continent === continent).length;
              const isActive = selectedContinent === continent;
              return (
                <button
                  key={continent}
                  onClick={() => setSelectedContinent(continent)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    isActive
                      ? "bg-blue-600 text-white shadow"
                      : "bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span>{continent}</span>
                  <span
                    className={`text-[9px] px-1 rounded-full ${
                      isActive ? "bg-blue-800 text-blue-100" : "bg-slate-700 text-slate-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Sort Controls */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Chercher pays, capitale..."
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl pl-8 pr-3 py-1 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-800/90 border border-slate-700 text-slate-300 text-xs rounded-xl px-2 py-1 focus:outline-none focus:border-blue-500"
            >
              <option value="name">Nom (A-Z)</option>
              <option value="population">Population</option>
              <option value="area">Superficie</option>
            </select>
          </div>
        </div>

        {/* Main Content: Responsive Split Layout */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden min-h-0">
          {/* Left Column: Country Grid & Quick Explorer (7 cols on lg, full on mobile when tab='list') */}
          <div
            className={`lg:col-span-7 p-3 sm:p-4 overflow-y-auto border-b lg:border-b-0 lg:border-r border-slate-800 space-y-2 h-full ${
              mobileTab === "list" ? "block" : "hidden lg:block"
            }`}
          >
            <div className="text-xs text-slate-400 flex items-center justify-between pb-1 px-1">
              <span>{filteredCountries.length} nations répertoriées</span>
              {selectedContinent !== "Tous" && onStartContinentQuiz && (
                <button
                  onClick={() => {
                    onClose();
                    onStartContinentQuiz(selectedContinent);
                  }}
                  className="text-xs text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1 cursor-pointer bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/20"
                >
                  <Play className="w-3 h-3 fill-current" />
                  Lancer Quiz {selectedContinent}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredCountries.map((c) => {
                const isSelected = selectedCountry?.code === c.code;
                return (
                  <button
                    key={c.code}
                    onClick={() => {
                      setSelectedCountry(c);
                      setMobileTab("detail");
                    }}
                    className={`flex items-center gap-3 p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-blue-600/20 border-blue-500 text-white shadow-md shadow-blue-500/15"
                        : "bg-slate-800/40 border-slate-800 hover:bg-slate-800 hover:border-slate-700 text-slate-300"
                    }`}
                  >
                    <div className="w-10 h-7 rounded-md overflow-hidden shadow flex-shrink-0 bg-slate-900 border border-slate-700 flex items-center justify-center">
                      <img
                        src={`https://flagcdn.com/w80/${c.code}.png`}
                        alt={c.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = "none";
                        }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-xs truncate text-white flex items-center gap-1.5">
                        <span>{c.name}</span>
                        <span className="text-[10px]">{c.flagEmoji}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 truncate flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="truncate">{c.capital}</span>
                        <span className="text-slate-600">•</span>
                        <span className="text-slate-400">{c.continent}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {filteredCountries.length === 0 && (
              <div className="p-8 text-center text-slate-500 text-sm">
                Aucun pays trouvé pour cette recherche.
              </div>
            )}
          </div>

          {/* Right Column: Country Inspector Card (5 cols on lg, full on mobile when tab='detail') */}
          <div
            className={`lg:col-span-5 p-4 sm:p-5 bg-slate-900/80 overflow-y-auto h-full flex flex-col justify-between ${
              mobileTab === "detail" ? "block" : "hidden lg:flex"
            }`}
          >
            {selectedCountry ? (
              <div className="space-y-3.5">
                {/* Mobile Back to List Button */}
                <div className="lg:hidden pb-1">
                  <button
                    onClick={() => setMobileTab("list")}
                    className="text-xs font-bold text-sky-300 hover:text-white flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-xl cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Retour à la liste des pays</span>
                  </button>
                </div>

                {/* Flag Preview & Title Header */}
                <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 p-3.5 shadow-xl">
                  <div className="flex items-center gap-3.5">
                    <div className="w-18 h-12 rounded-lg overflow-hidden shadow border border-slate-700 flex-shrink-0 bg-slate-900">
                      <img
                        src={`https://flagcdn.com/w160/${selectedCountry.code}.png`}
                        alt={selectedCountry.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base sm:text-lg font-black text-white">{selectedCountry.name}</h3>
                        <span className="text-sm">{selectedCountry.flagEmoji}</span>
                      </div>
                      <p className="text-xs text-sky-400 font-bold">{selectedCountry.continent}</p>
                    </div>
                  </div>
                </div>

                {/* Key Statistics Grid */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-0.5">
                      <MapPin className="w-3 h-3 text-red-400" />
                      <span>Capitale</span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-white truncate">{selectedCountry.capital}</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-0.5">
                      <Users className="w-3 h-3 text-emerald-400" />
                      <span>Population</span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-white truncate">
                      {selectedCountry.population >= 1
                        ? `${selectedCountry.population} M`
                        : `${Math.round(selectedCountry.population * 1000).toLocaleString("fr-FR")} hab.`}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-0.5">
                      <Maximize2 className="w-3 h-3 text-cyan-400" />
                      <span>Superficie</span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-white truncate">
                      {selectedCountry.area.toLocaleString("fr-FR")} km²
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-0.5">
                      <Compass className="w-3 h-3 text-amber-400" />
                      <span>Monnaie</span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-white truncate">
                      {selectedCountry.currency || "Monnaie locale"}
                    </div>
                  </div>
                </div>

                {/* Geography & Physical Records */}
                <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 space-y-1.5 text-xs">
                  {selectedCountry.highestPeak && (
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <Mountain className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        Point culminant :
                      </span>
                      <span className="font-semibold text-white truncate max-w-[160px]">{selectedCountry.highestPeak}</span>
                    </div>
                  )}

                  {selectedCountry.longestRiver && (
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <Waves className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        Fleuve principal :
                      </span>
                      <span className="font-semibold text-white truncate max-w-[160px]">{selectedCountry.longestRiver}</span>
                    </div>
                  )}

                  {selectedCountry.language && (
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="text-slate-400">Langue(s) :</span>
                      <span className="font-semibold text-white truncate max-w-[160px]">{selectedCountry.language}</span>
                    </div>
                  )}
                </div>

                {/* Fun Fact / Anecdote */}
                {selectedCountry.funFact && (
                  <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 text-xs text-amber-200">
                    <div className="font-bold flex items-center gap-1.5 mb-1 text-amber-300">
                      <Award className="w-4 h-4" />
                      Le saviez-vous ?
                    </div>
                    <p className="leading-relaxed text-slate-200 text-[11px] sm:text-xs">{selectedCountry.funFact}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center p-8 text-slate-500 text-xs">
                Sélectionnez un pays dans la liste pour voir sa fiche détaillée.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
