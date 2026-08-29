import React, { useEffect, useState } from "react";
import { LeaderboardEntry, UserAccount } from "../types";
import { sounds } from "../utils/sound";
import { Trophy, Medal, X, RefreshCw, Crown, Shield, Sparkles, Flame, CheckCircle } from "lucide-react";

interface LeaderboardModalProps {
  user: UserAccount;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ user, onClose }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterBy, setFilterBy] = useState<"xp" | "wins" | "accuracy">("xp");

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/leaderboard");
      const data = await res.json();
      if (Array.isArray(data)) {
        setEntries(data);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const sortedEntries = [...entries].sort((a, b) => {
    if (filterBy === "xp") return b.xp - a.xp;
    if (filterBy === "wins") return b.wins - a.wins;
    return b.accuracy - a.accuracy;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-gradient-to-b from-[#122b68] via-[#0b1d47] to-[#06112a] border-2 border-cyan-400/60 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative text-slate-100 flex flex-col max-h-[90vh]">
        {/* Blue Glow Top */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-32 bg-cyan-500/25 rounded-full blur-3xl pointer-events-none" />

        {/* Header in Blue Theme */}
        <div className="p-5 border-b border-cyan-400/25 flex items-center justify-between bg-gradient-to-r from-blue-950/80 via-blue-900/40 to-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 border-2 border-cyan-400/50 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-2xl">
              🏆
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-extrabold text-lg text-white font-heading tracking-wide">Classement Mondial SoykGames</h2>
                <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-sm">
                  Saison 1
                </span>
              </div>
              <p className="text-xs text-sky-200">Les plus grands stratèges et champions de la planète</p>
            </div>
          </div>
          <button
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-blue-950/80 hover:bg-blue-900 text-sky-200 hover:text-white border border-cyan-400/40 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Toolbar in Blue Theme */}
        <div className="px-5 py-3 bg-[#071330]/90 border-b border-cyan-400/20 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-sky-200 font-bold mr-1">Trier par :</span>
            <button
              onClick={() => {
                sounds.playClick();
                setFilterBy("xp");
              }}
              className={`px-3 py-1.5 rounded-xl font-black transition cursor-pointer border ${
                filterBy === "xp"
                  ? "bg-gradient-to-r from-cyan-400 to-blue-600 text-white border-white shadow-md shadow-cyan-500/30 scale-102"
                  : "bg-blue-950/60 text-sky-200 border-blue-800/60 hover:bg-blue-900/60"
              }`}
            >
              Points XP
            </button>
            <button
              onClick={() => {
                sounds.playClick();
                setFilterBy("wins");
              }}
              className={`px-3 py-1.5 rounded-xl font-black transition cursor-pointer border ${
                filterBy === "wins"
                  ? "bg-gradient-to-r from-cyan-400 to-blue-600 text-white border-white shadow-md shadow-cyan-500/30 scale-102"
                  : "bg-blue-950/60 text-sky-200 border-blue-800/60 hover:bg-blue-900/60"
              }`}
            >
              Victoires
            </button>
            <button
              onClick={() => {
                sounds.playClick();
                setFilterBy("accuracy");
              }}
              className={`px-3 py-1.5 rounded-xl font-black transition cursor-pointer border ${
                filterBy === "accuracy"
                  ? "bg-gradient-to-r from-cyan-400 to-blue-600 text-white border-white shadow-md shadow-cyan-500/30 scale-102"
                  : "bg-blue-950/60 text-sky-200 border-blue-800/60 hover:bg-blue-900/60"
              }`}
            >
              Précision %
            </button>
          </div>

          <button
            onClick={() => {
              sounds.playClick();
              fetchLeaderboard();
            }}
            className="flex items-center gap-1.5 text-sky-200 hover:text-white transition p-2 rounded-xl bg-blue-950/80 border border-cyan-400/30 hover:bg-blue-900"
            title="Rafraîchir"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-cyan-300" : ""}`} />
            <span className="hidden sm:inline font-bold">Actualiser</span>
          </button>
        </div>

        {/* Entries List in Blue Theme */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-2.5 flex-1">
          {sortedEntries.map((player, index) => {
            const isUser = player.pseudo.toLowerCase() === user.pseudo.toLowerCase();
            const rank = index + 1;

            return (
              <div
                key={player.id || index}
                className={`flex items-center justify-between p-3.5 rounded-2xl border-2 transition ${
                  isUser
                    ? "bg-cyan-500/20 border-cyan-400 shadow-lg shadow-cyan-500/20 ring-2 ring-cyan-400/40"
                    : rank === 1
                    ? "bg-gradient-to-r from-blue-900/90 via-indigo-900/60 to-blue-950/80 border-cyan-400/80 shadow-md"
                    : rank === 2
                    ? "bg-gradient-to-r from-slate-900/90 via-blue-950/70 to-slate-950 border-sky-400/60"
                    : rank === 3
                    ? "bg-gradient-to-r from-blue-950/80 via-slate-900 to-slate-950 border-blue-500/40"
                    : "bg-blue-950/40 border-blue-900/60 hover:bg-blue-900/40"
                }`}
              >
                {/* Rank + Avatar + Name */}
                <div className="flex items-center gap-3 min-w-0">
                  {/* Rank Badge */}
                  <div className="w-8 flex items-center justify-center font-extrabold text-sm">
                    {rank === 1 ? (
                      <span className="text-2xl drop-shadow">🥇</span>
                    ) : rank === 2 ? (
                      <span className="text-2xl drop-shadow">🥈</span>
                    ) : rank === 3 ? (
                      <span className="text-2xl drop-shadow">🥉</span>
                    ) : (
                      <span className="text-cyan-300 font-mono font-black">#{rank}</span>
                    )}
                  </div>

                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 border border-cyan-400/40 flex items-center justify-center text-xl shrink-0 shadow">
                    {player.avatar}
                  </div>

                  {/* Name + Title + Country */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-sm text-white truncate max-w-[140px] sm:max-w-[200px]">
                        {player.pseudo}
                      </span>
                      {player.isSoykStaff && (
                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 uppercase tracking-wider flex items-center gap-0.5 shadow-sm">
                          <Crown className="w-2.5 h-2.5" /> Créateur
                        </span>
                      )}
                      {isUser && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-cyan-500/30 text-cyan-200 border border-cyan-400/40">
                          Vous
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-sky-300">
                      <span className="truncate">{player.title}</span>
                      <span>•</span>
                      <span className="text-sky-200">{player.country}</span>
                    </div>
                  </div>
                </div>

                {/* Score / Stats */}
                <div className="flex items-center gap-4 text-right shrink-0">
                  <div className="hidden sm:block">
                    <span className="text-[10px] uppercase text-sky-300 font-bold block">Victoires</span>
                    <span className="text-xs font-black text-white">{player.wins} v.</span>
                  </div>
                  <div className="hidden sm:block">
                    <span className="text-[10px] uppercase text-sky-300 font-bold block">Précision</span>
                    <span className="text-xs font-black text-cyan-300">{player.accuracy}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-cyan-300 block font-black">Score XP</span>
                    <span className="text-sm font-black text-cyan-200 font-mono-stat">{player.xp.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="p-4 bg-[#06112a] border-t border-cyan-400/20 text-center text-xs text-sky-300 flex items-center justify-between">
          <span>Classement officiel géré par le système SoykGames</span>
          <span className="text-cyan-300 font-bold">Par Soyinka (SoykGames)</span>
        </div>
      </div>
    </div>
  );
};
