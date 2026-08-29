import React, { useState, useMemo } from "react";
import { HISTORICAL_EMPIRES } from "../data/countries";
import { sounds } from "../utils/sound";
import {
  X,
  BookOpen,
  Crown,
  MapPin,
  Calendar,
  Sparkles,
  Compass,
  ShieldCheck,
  Search,
  ChevronLeft,
  Globe2,
} from "lucide-react";
import { HistoricalEmpire } from "../types";

interface EmpiresGuideModalProps {
  onClose: () => void;
}

export const EmpiresGuideModal: React.FC<EmpiresGuideModalProps> = ({ onClose }) => {
  const [selectedContinent, setSelectedContinent] = useState<string>("Tous");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmpire, setSelectedEmpire] = useState<HistoricalEmpire>(HISTORICAL_EMPIRES[0]);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  const continents = ["Tous", "Afrique", "Asie", "Europe", "Amériques"];

  const filteredEmpires = useMemo(() => {
    return HISTORICAL_EMPIRES.filter((emp) => {
      const matchContinent =
        selectedContinent === "Tous" || emp.continent === selectedContinent;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.capital.toLowerCase().includes(q) ||
        emp.keyEmperor.toLowerCase().includes(q) ||
        emp.funFact.toLowerCase().includes(q);
      return matchContinent && matchSearch;
    });
  }, [selectedContinent, searchQuery]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="glass-panel rounded-3xl w-full max-w-5xl overflow-hidden shadow-2xl relative text-slate-100 flex flex-col max-h-[92vh] border border-slate-750">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-emerald-950/50 via-slate-900 to-slate-950 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shadow-lg shadow-emerald-500/10 shrink-0">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-base sm:text-lg text-white">
                  Encyclopédie des Grands Empires & Civilisations
                </h2>
                <span className="hidden sm:inline-block text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {HISTORICAL_EMPIRES.length} Empires
                </span>
              </div>
              <p className="text-xs text-slate-400 line-clamp-1">
                Afrique, Asie, Europe, Amériques — Dynasties, conquêtes & empereurs
              </p>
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

        {/* Filter Toolbar */}
        <div className="px-4 py-2.5 bg-slate-950/90 border-b border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0">
          {/* Continent Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {continents.map((c) => (
              <button
                key={c}
                onClick={() => {
                  sounds.playClick();
                  setSelectedContinent(c);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition whitespace-nowrap cursor-pointer ${
                  selectedContinent === c
                    ? "bg-emerald-500 text-slate-950 shadow-md"
                    : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-850"
                }`}
              >
                {c === "Tous" && "🌍 "}
                {c === "Afrique" && "🦁 "}
                {c === "Asie" && "🐉 "}
                {c === "Europe" && "🦅 "}
                {c === "Amériques" && "☀️ "}
                {c}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[200px] sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un empire, empereur..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden">
          {/* Left Empires List */}
          <div
            className={`p-3 sm:p-4 border-r border-slate-800 overflow-y-auto space-y-2 bg-slate-950/60 md:col-span-5 lg:col-span-4 ${
              mobileShowDetail ? "hidden md:block" : "block"
            }`}
          >
            <div className="flex items-center justify-between px-2 mb-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                {filteredEmpires.length} Empires trouvés
              </span>
            </div>

            {filteredEmpires.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-xs">
                Aucun empire ne correspond à votre recherche.
              </div>
            ) : (
              filteredEmpires.map((empire) => {
                const isSelected = selectedEmpire.name === empire.name;
                return (
                  <button
                    key={empire.name}
                    onClick={() => {
                      sounds.playClick();
                      setSelectedEmpire(empire);
                      setMobileShowDetail(true);
                    }}
                    className={`w-full text-left p-3 rounded-2xl border transition flex items-center gap-3 cursor-pointer ${
                      isSelected
                        ? "bg-emerald-500/20 border-emerald-500/60 shadow-md ring-1 ring-emerald-500/40"
                        : "bg-slate-900/80 border-slate-800 hover:bg-slate-850"
                    }`}
                  >
                    <span className="text-2xl">{empire.badgeEmoji}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h3
                          className={`font-black text-sm truncate ${
                            isSelected ? "text-emerald-300" : "text-white"
                          }`}
                        >
                          {empire.name}
                        </h3>
                        {empire.continent && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 shrink-0">
                            {empire.continent}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">{empire.period}</p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Empire Details */}
          <div
            className={`p-4 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 bg-slate-900/90 md:col-span-7 lg:col-span-8 ${
              !mobileShowDetail ? "hidden md:block" : "block"
            }`}
          >
            {/* Mobile Back button */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileShowDetail(false)}
                className="flex items-center gap-1 text-xs font-black text-emerald-400 mb-2 py-1 px-2.5 rounded-xl bg-slate-800 border border-slate-700 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>← Retour à la liste des empires</span>
              </button>
            </div>

            {/* Header detail */}
            <div className="flex items-start justify-between gap-3 sm:gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3 sm:gap-3.5">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-emerald-500/25 to-teal-500/10 border border-emerald-500/40 flex items-center justify-center text-3xl sm:text-4xl shadow-xl shadow-emerald-500/10 shrink-0">
                  {selectedEmpire.badgeEmoji}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg sm:text-2xl font-black text-white">
                      {selectedEmpire.name}
                    </h3>
                    {selectedEmpire.continent && (
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        {selectedEmpire.continent}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold mt-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{selectedEmpire.period}</span>
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full google-badge text-sky-200 text-[11px] font-semibold shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Vérifié Google & SoykGames</span>
                <span className="sm:hidden">Vérifié</span>
              </div>
            </div>

            {/* Grid of Key Properties */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
              <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-inner">
                <div className="flex items-center gap-2 text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  <span>Capitale(s) Historique(s)</span>
                </div>
                <p className="text-xs sm:text-sm font-black text-white">
                  {selectedEmpire.capital}
                </p>
              </div>

              <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-inner">
                <div className="flex items-center gap-2 text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-1">
                  <Compass className="w-3.5 h-3.5 text-sky-400" />
                  <span>Apogée Territorial</span>
                </div>
                <p className="text-xs sm:text-sm font-black text-white">
                  {selectedEmpire.peakTerritory}
                </p>
              </div>

              <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-950/80 border border-slate-800 sm:col-span-2 shadow-inner">
                <div className="flex items-center gap-2 text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-1">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <span>Dirigeants & Empereurs Clés</span>
                </div>
                <p className="text-xs sm:text-sm font-black text-amber-300">
                  {selectedEmpire.keyEmperor}
                </p>
              </div>
            </div>

            {/* Fun Fact / Anecdote box */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-950 to-slate-950 border border-emerald-500/35 shadow-lg">
              <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs uppercase tracking-wider mb-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Le Saviez-Vous ? (Fait Historique Authentifié)</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic font-medium">
                "{selectedEmpire.funFact}"
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-slate-950 border-t border-slate-800 text-center text-xs text-slate-400 flex items-center justify-between flex-wrap gap-2 shrink-0">
          <span className="hidden sm:inline">
            Étudiez ces empires pour briller dans le mode "Grands Empires" !
          </span>
          <span className="sm:hidden text-[11px]">
            {filteredEmpires.length} empires répertoriés
          </span>
          <button
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black hover:bg-emerald-400 transition cursor-pointer"
          >
            Fermer le guide
          </button>
        </div>
      </div>
    </div>
  );
};

