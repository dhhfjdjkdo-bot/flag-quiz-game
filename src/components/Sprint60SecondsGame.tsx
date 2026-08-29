import React, { useState, useEffect, useRef, useMemo } from "react";
import { Flag3D } from "./Flag3D";
import { WORLD_COUNTRIES, DetailedCountry } from "../data/allWorldCountries";
import {
  Timer,
  Flame,
  Zap,
  CheckCircle2,
  XCircle,
  Trophy,
  RotateCcw,
  Sparkles,
  Coins,
  Star,
  X,
  Medal,
  Award,
  Volume2,
  VolumeX,
} from "lucide-react";
import { sounds } from "../utils/sound";

interface Sprint60SecondsGameProps {
  onClose: () => void;
  onAddRewards?: (coins: number, stars: number, xp: number) => void;
}

interface SprintQuestion {
  id: string;
  type: "flag" | "capital" | "surface";
  question: string;
  country: DetailedCountry;
  options: string[];
  correctIndex: number;
}

function generateSprintQuestions(count: number = 80): SprintQuestion[] {
  const shuffled = [...WORLD_COUNTRIES].sort(() => 0.5 - Math.random());
  const questions: SprintQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const target = shuffled[i % shuffled.length];
    const qTypeRand = Math.random();

    // 1. Flag -> Country Name
    if (qTypeRand < 0.45) {
      const distractors = WORLD_COUNTRIES.filter((c) => c.code !== target.code)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
        .map((c) => c.name);
      const options = [...distractors, target.name].sort(() => 0.5 - Math.random());

      questions.push({
        id: `sprint_flag_${i}`,
        type: "flag",
        question: `À quel pays appartient ce drapeau national ?`,
        country: target,
        options,
        correctIndex: options.indexOf(target.name),
      });
    }
    // 2. Country -> Capital
    else if (qTypeRand < 0.75) {
      const distractors = WORLD_COUNTRIES.filter((c) => c.code !== target.code)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
        .map((c) => c.capital);
      const options = [...distractors, target.capital].sort(() => 0.5 - Math.random());

      questions.push({
        id: `sprint_cap_${i}`,
        type: "capital",
        question: `Quelle est la capitale officielle de ${target.name} ?`,
        country: target,
        options,
        correctIndex: options.indexOf(target.capital),
      });
    }
    // 3. Superficie Comparison
    else {
      const distractors = WORLD_COUNTRIES.filter((c) => c.code !== target.code)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
      // Pick the largest among target + distractors
      const pool = [target, ...distractors];
      pool.sort((a, b) => b.area - a.area);
      const largest = pool[0];
      const options = [target.name, ...distractors.map((d) => d.name)].sort(() => 0.5 - Math.random());

      questions.push({
        id: `sprint_surf_${i}`,
        type: "surface",
        question: `Lequel de ces pays possède la plus grande superficie (km²) ?`,
        country: largest,
        options,
        correctIndex: options.indexOf(largest.name),
      });
    }
  }

  return questions;
}

export const Sprint60SecondsGame: React.FC<Sprint60SecondsGameProps> = ({
  onClose,
  onAddRewards,
}) => {
  const [questions, setQuestions] = useState<SprintQuestion[]>(() => generateSprintQuestions());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60.0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  // Scores & Streak
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  // Feedback state
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  // High score in local storage
  const [bestScore, setBestScore] = useState(() => {
    try {
      return parseInt(localStorage.getItem("soyk_sprint_60s_best") || "0", 10);
    } catch {
      return 0;
    }
  });

  const currentQ = questions[currentIndex] || questions[0];

  // Timer Tick
  useEffect(() => {
    if (!isPlaying || isGameOver) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          clearInterval(timer);
          setIsGameOver(true);
          sounds.playCelebration();
          return 0;
        }
        return Math.max(0, parseFloat((prev - 0.1).toFixed(1)));
      });
    }, 100);

    return () => clearInterval(timer);
  }, [isPlaying, isGameOver]);

  // Handle Game Over Rewards
  useEffect(() => {
    if (isGameOver) {
      if (score > bestScore) {
        setBestScore(score);
        try {
          localStorage.setItem("soyk_sprint_60s_best", score.toString());
        } catch {}
      }

      // Calculate rewards
      const earnedCoins = Math.round(score * 0.8 + correctCount * 5);
      const earnedStars = score >= 2000 ? 3 : score >= 1200 ? 2 : score >= 500 ? 1 : 0;
      const earnedXp = Math.round(score * 1.2);

      if (onAddRewards) {
        onAddRewards(earnedCoins, earnedStars, earnedXp);
      }
    }
  }, [isGameOver, score, bestScore, correctCount, onAddRewards]);

  // Handle Answer
  const handleSelectOption = (idx: number) => {
    if (isAnswered || isGameOver) return;
    setIsAnswered(true);
    setSelectedIdx(idx);
    setTotalCount((c) => c + 1);

    const isCorrect = idx === currentQ.correctIndex;

    if (isCorrect) {
      sounds.playCorrect();
      const comboMult = combo >= 5 ? 3 : combo >= 2 ? 2 : 1;
      const points = 100 * comboMult;
      setScore((s) => s + points);
      setCombo((c) => {
        const next = c + 1;
        if (next > maxCombo) setMaxCombo(next);
        return next;
      });
      setCorrectCount((c) => c + 1);

      // Add time bonus on correct (+1.2s)
      setTimeLeft((t) => Math.min(60, t + 1.2));
    } else {
      sounds.playWrong();
      setCombo(0);
    }

    // Auto next after 350ms for hyper fast gameplay
    setTimeout(() => {
      setIsAnswered(false);
      setSelectedIdx(null);
      setCurrentIndex((prev) => prev + 1);
    }, 380);
  };

  const handleRestart = () => {
    sounds.playClick();
    setQuestions(generateSprintQuestions());
    setCurrentIndex(0);
    setTimeLeft(60.0);
    setIsGameOver(false);
    setIsPlaying(true);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setTotalCount(0);
    setIsAnswered(false);
    setSelectedIdx(null);
  };

  // Timer Color Class
  const timerColor =
    timeLeft <= 10
      ? "text-rose-400 animate-pulse border-rose-500/80 bg-rose-950/80"
      : timeLeft <= 25
      ? "text-amber-300 border-amber-400/60 bg-amber-950/60"
      : "text-cyan-300 border-cyan-400/60 bg-slate-950/80";

  return (
    <div className="w-full text-slate-100 flex flex-col items-center animate-fadeIn py-2 sm:py-4 px-2 sm:px-4">
      <div className="w-full max-w-4xl mx-auto space-y-3 sm:space-y-4">
        
        {/* TOP SPRINT BAR */}
        <div className="p-3.5 sm:p-4 rounded-3xl game-blue-bar flex items-center justify-between shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl game-btn-3d-red flex items-center justify-center text-xl sm:text-2xl shadow-lg border border-rose-300">
              ⚡
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-xl font-black text-white uppercase font-heading tracking-tight">
                  Sprint 60 Secondes
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-400/40 animate-pulse">
                  Chrono Éclair
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-sky-200 font-medium">
                Enchaînez un maximum de pays et capitales avant la fin du compte à rebours !
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* GIANT COUNTDOWN TIMER */}
            <div
              className={`px-3.5 sm:px-5 py-2 rounded-2xl border-2 flex items-center gap-2 shadow-2xl transition-all ${timerColor}`}
            >
              <Timer className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-lg sm:text-2xl font-black font-mono-stat">
                {timeLeft.toFixed(1)}s
              </span>
            </div>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PROGRESS BAR (60s) */}
        <div className="w-full h-2 rounded-full bg-slate-950/80 border border-blue-400/30 overflow-hidden shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all duration-100"
            style={{ width: `${(timeLeft / 60) * 100}%` }}
          />
        </div>

        {/* MAIN GAMEPLAY ARENA */}
        {!isGameOver ? (
          <div className="p-4 sm:p-6 rounded-3xl glass-panel border-2 border-cyan-400/40 shadow-2xl space-y-4">
            
            {/* SCORE & COMBO BAR */}
            <div className="flex items-center justify-between px-2 text-xs font-bold text-slate-300 border-b border-blue-400/20 pb-3">
              <div className="flex items-center gap-3">
                <span className="text-sm">
                  Score : <strong className="text-yellow-300 font-black font-mono-stat text-base">{score} pts</strong>
                </span>
                <span className="text-slate-400">
                  Record : <strong className="text-sky-300 font-mono-stat">{bestScore} pts</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 font-black flex items-center gap-1 font-mono-stat">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  Combo x{combo}
                </span>
                <span className="text-emerald-400 font-mono-stat">
                  {correctCount} pays trouvés
                </span>
              </div>
            </div>

            {/* 3D FLAG / MEDIA QUESTION STAGE */}
            <div className="flex flex-col items-center justify-center py-1">
              <div className="w-full max-w-sm">
                <Flag3D
                  countryCode={currentQ.country.code}
                  countryName={currentQ.type === "flag" ? "Drapeau Mystère ❓" : currentQ.country.name}
                  aspectRatio="compact"
                  className="shadow-2xl"
                />
              </div>

              {/* Question text */}
              <h2 className="text-base sm:text-xl font-extrabold text-white text-center mt-3 max-w-lg leading-snug">
                {currentQ.question}
              </h2>
            </div>

            {/* 4 RAPID CHOICE BUTTONS (2x2 Grid) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-2">
              {currentQ.options.map((option, idx) => {
                const isCorrectIndex = idx === currentQ.correctIndex;
                const isSelectedByUser = idx === selectedIdx;

                let buttonStyle =
                  "bg-[#0e2254] hover:bg-[#183980] border-2 border-blue-400/30 hover:border-cyan-400 text-white shadow-lg";
                let animationClass = "";

                if (isAnswered) {
                  if (isCorrectIndex) {
                    buttonStyle =
                      "bg-emerald-600 border-2 border-emerald-300 text-white ring-4 ring-emerald-400/60 shadow-2xl shadow-emerald-500/50";
                    animationClass = "animate-pop-correct";
                  } else if (isSelectedByUser) {
                    buttonStyle =
                      "bg-rose-600 border-2 border-rose-300 text-white ring-4 ring-rose-500/60 shadow-2xl shadow-rose-600/50";
                    animationClass = "animate-shake";
                  } else {
                    buttonStyle = "bg-slate-950/40 border-slate-900 text-slate-600 opacity-25";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all duration-150 flex items-center justify-between gap-3 group cursor-pointer active:scale-95 ${buttonStyle} ${animationClass}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-slate-950/80 border border-cyan-400/40 text-cyan-300 flex items-center justify-center font-black text-xs sm:text-sm shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="font-extrabold text-sm sm:text-base leading-snug truncate">
                        {option}
                      </span>
                    </div>

                    {isAnswered && isCorrectIndex && (
                      <CheckCircle2 className="w-6 h-6 text-white shrink-0 animate-fadeIn" />
                    )}
                    {isAnswered && isSelectedByUser && !isCorrectIndex && (
                      <XCircle className="w-6 h-6 text-white shrink-0 animate-fadeIn" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* GAME OVER RESULTS MODAL */
          <div className="p-6 sm:p-8 rounded-3xl glass-panel border-2 border-yellow-400/60 text-center shadow-2xl space-y-5 animate-pop-correct">
            <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto rounded-3xl game-btn-3d-yellow flex items-center justify-center text-4xl sm:text-5xl shadow-2xl border-2 border-yellow-200 animate-star-glow">
              ⚡
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white uppercase font-heading">
                Temps Écoulé ! 60s Chrono
              </h2>
              <p className="text-xs sm:text-sm text-sky-200 mt-1">
                {score >= 2000
                  ? "⚡ Performance Légendaire ! Vitesse et précision absolues !"
                  : score >= 1000
                  ? "🎉 Très bon Sprint ! Vous maîtrisez les drapeaux et capitales !"
                  : "👍 Bon entraînement ! Relancez pour battre votre record personnel."}
              </p>
            </div>

            {/* 3-STAR RATING SYSTEM */}
            {(() => {
              const starsCount = score >= 2000 ? 3 : score >= 1200 ? 2 : score >= 500 ? 1 : 0;
              return (
                <div className="my-2 py-3 px-4 rounded-2xl bg-slate-950/70 border border-yellow-400/40 inline-flex flex-col items-center justify-center shadow-lg">
                  <div className="flex items-center gap-3 sm:gap-4 my-1">
                    {[1, 2, 3].map((starIdx) => {
                      const isEarned = starIdx <= starsCount;
                      return (
                        <div
                          key={starIdx}
                          className={`transition-all duration-500 ${
                            isEarned ? "scale-110 animate-star-pop" : "opacity-25 grayscale scale-95"
                          }`}
                          style={{ animationDelay: `${starIdx * 180}ms` }}
                        >
                          <div
                            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl ${
                              isEarned
                                ? "bg-gradient-to-tr from-amber-500 via-yellow-400 to-yellow-200 border-2 border-yellow-100 shadow-xl shadow-amber-500/40 animate-star-glow"
                                : "bg-slate-900 border border-slate-700"
                            }`}
                          >
                            ⭐
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <span className="text-xs font-black uppercase tracking-wider text-yellow-300 mt-2">
                    {starsCount === 3
                      ? "⭐⭐⭐ Maîtrise Éclair (3/3 Étoiles)"
                      : starsCount === 2
                      ? "⭐⭐☆ Excellent Score (2/3 Étoiles)"
                      : starsCount === 1
                      ? "⭐☆☆ Niveau Validé (1/3 Étoile)"
                      : "☆☆☆ Entraînez-vous encore (0/3 Étoile)"}
                  </span>
                </div>
              );
            })()}

            {/* STATS TILES */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-xl mx-auto">
              <div className="p-3 rounded-2xl bg-[#091a3e] border border-blue-400/30">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Score Total</span>
                <span className="font-black text-lg sm:text-xl text-yellow-300 font-mono-stat">{score} pts</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#091a3e] border border-blue-400/30">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Pays Trouvés</span>
                <span className="font-black text-lg sm:text-xl text-emerald-400 font-mono-stat">{correctCount}</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#091a3e] border border-blue-400/30">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Précision</span>
                <span className="font-black text-lg sm:text-xl text-cyan-300 font-mono-stat">
                  {totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0}%
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-[#091a3e] border border-blue-400/30">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Combo Max</span>
                <span className="font-black text-lg sm:text-xl text-amber-400 font-mono-stat">x{maxCombo}</span>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
              <button
                type="button"
                onClick={handleRestart}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl game-btn-3d-green text-white font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-xl active:scale-95"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rejouer le Sprint ⚡</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-sm transition cursor-pointer"
              >
                Menu Principal
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
