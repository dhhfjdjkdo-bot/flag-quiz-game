import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Flag3D } from "./Flag3D";
import { WORLD_COUNTRIES, DetailedCountry } from "../data/allWorldCountries";
import {
  Sparkles,
  HelpCircle,
  RotateCcw,
  Trophy,
  Flame,
  CheckCircle2,
  XCircle,
  Coins,
  Star,
  Zap,
  ArrowRight,
  Lightbulb,
  X,
  Volume2,
  VolumeX,
} from "lucide-react";
import { sounds } from "../utils/sound";

interface FlagWordleGameProps {
  onClose: () => void;
  onReward?: (coins: number, stars: number, xp: number) => void;
  onAddRewards?: (coins: number, stars: number, xp: number) => void;
}

// Clean accents and spaces for matching
function normalizeText(text: string): string {
  return text
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Z]/g, "");
}

export const FlagWordleGame: React.FC<FlagWordleGameProps> = ({
  onClose,
  onReward,
  onAddRewards,
}) => {
  // Pick random country from list
  const [countriesPool, setCountriesPool] = useState<DetailedCountry[]>(() =>
    [...WORLD_COUNTRIES].sort(() => 0.5 - Math.random())
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentCountry = countriesPool[currentIndex] || WORLD_COUNTRIES[0];

  // Target word normalized (e.g., "FRANCE")
  const targetWord = useMemo(
    () => normalizeText(currentCountry.name),
    [currentCountry]
  );

  // Guessed letters (set of uppercase characters)
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [wrongGuessesCount, setWrongGuessesCount] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [revealedHint, setRevealedHint] = useState<string | null>(null);
  const [solvedCount, setSolvedCount] = useState(0);
  const [sessionCoins, setSessionCoins] = useState(0);
  const [sessionStars, setSessionStars] = useState(0);

  const MAX_WRONG = 6;

  // Check if won
  const isWon = useMemo(() => {
    if (!targetWord) return false;
    return targetWord.split("").every((letter) => guessedLetters.includes(letter));
  }, [targetWord, guessedLetters]);

  // Check if lost
  const isLost = wrongGuessesCount >= MAX_WRONG;

  // Handle letter guess
  const guessLetter = useCallback(
    (letter: string) => {
      const char = letter.toUpperCase();
      if (guessedLetters.includes(char) || isWon || isLost) return;

      setGuessedLetters((prev) => [...prev, char]);

      if (targetWord.includes(char)) {
        sounds.playCorrect();
      } else {
        sounds.playWrong();
        setWrongGuessesCount((prev) => prev + 1);
      }
    },
    [guessedLetters, isWon, isLost, targetWord]
  );

  // Keyboard event listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const char = e.key.toUpperCase();
      if (/^[A-Z]$/.test(char)) {
        guessLetter(char);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [guessLetter]);

  // Win effect & rewards
  useEffect(() => {
    if (isWon && !isRevealed) {
      setIsRevealed(true);
      sounds.playCelebration();
      const points = 100 + streak * 25 - wrongGuessesCount * 10;
      setScore((s) => s + Math.max(20, points));
      setStreak((st) => {
        const next = st + 1;
        if (next > bestStreak) setBestStreak(next);
        return next;
      });
      setSolvedCount((c) => c + 1);
      setSessionCoins((c) => c + 30 + streak * 5);
      if ((solvedCount + 1) % 3 === 0) {
        setSessionStars((s) => s + 1);
      }
      if (onAddRewards) {
        onAddRewards(30 + streak * 5, 1, 50);
      }
    }
  }, [isWon, isRevealed, streak, bestStreak, wrongGuessesCount, solvedCount, onAddRewards]);

  // Next country
  const handleNextCountry = () => {
    sounds.playClick();
    setGuessedLetters([]);
    setWrongGuessesCount(0);
    setIsRevealed(false);
    setRevealedHint(null);
    setCurrentIndex((prev) => (prev + 1) % countriesPool.length);
  };

  // Hint button: reveal continent or 1 free letter
  const handleUseHint = () => {
    if (revealedHint) return;
    sounds.playClick();
    const unrevealed = targetWord
      .split("")
      .filter((char) => !guessedLetters.includes(char));

    if (unrevealed.length > 0) {
      const randomChar = unrevealed[Math.floor(Math.random() * unrevealed.length)];
      setGuessedLetters((prev) => [...prev, randomChar]);
      setRevealedHint(
        `Indice : Capitale = ${currentCountry.capital} • Continent = ${currentCountry.continent}`
      );
    }
  };

  const KEYBOARD_ROWS = [
    ["A", "Z", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["Q", "S", "D", "F", "G", "H", "J", "K", "L", "M"],
    ["W", "X", "C", "V", "B", "N"],
  ];

  return (
    <div className="w-full text-slate-100 flex flex-col items-center animate-fadeIn py-2 sm:py-4 px-2 sm:px-4">
      <div className="w-full max-w-4xl mx-auto space-y-4">
        
        {/* TOP HEADER STATUS BAR */}
        <div className="p-3.5 sm:p-4 rounded-3xl game-blue-bar flex items-center justify-between shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl game-btn-3d-yellow flex items-center justify-center text-xl sm:text-2xl shadow-lg border border-yellow-200">
              🔤
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-xl font-black text-white uppercase font-heading tracking-tight">
                  Devine les Lettres du Pays
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                  Drapeau 3D
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-sky-200 font-medium">
                Regardez le drapeau 3D et trouvez le nom du pays lettre par lettre !
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Streak pill */}
            <div className="px-3 py-1.5 rounded-2xl bg-slate-950/80 border border-amber-500/40 flex items-center gap-1.5 shadow-md">
              <Flame className="w-4 h-4 text-amber-400 animate-bounce" />
              <span className="text-xs font-black text-amber-300 font-mono-stat">
                x{streak}
              </span>
            </div>

            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* MAIN GAME CARD */}
        <div className="p-4 sm:p-6 rounded-3xl glass-panel border-2 border-cyan-400/40 shadow-2xl space-y-4">
          
          {/* STATS STRIP */}
          <div className="flex items-center justify-between px-2 text-xs font-bold text-slate-300 border-b border-blue-400/20 pb-3">
            <div className="flex items-center gap-4">
              <span>
                Pays trouvés : <strong className="text-cyan-300 font-mono-stat">{solvedCount}</strong>
              </span>
              <span>
                Score : <strong className="text-yellow-300 font-mono-stat">{score} pts</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-rose-300">
                Erreurs : <strong className="font-mono-stat">{wrongGuessesCount}/{MAX_WRONG}</strong>
              </span>
              <div className="flex gap-1">
                {Array.from({ length: MAX_WRONG }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-2.5 h-2.5 rounded-full ${
                      i < wrongGuessesCount ? "bg-rose-500 shadow-rose-500/50" : "bg-slate-800"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* 3D WAVING FLAG DISPLAY */}
          <div className="w-full max-w-md mx-auto">
            <Flag3D
              countryCode={currentCountry.code}
              countryName={isRevealed || isLost ? currentCountry.name : "Pays Mystère ❓"}
              aspectRatio="compact"
              className="shadow-2xl"
            />
          </div>

          {/* MYSTERY LETTERS SLOTS */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5 py-3">
            {targetWord.split("").map((letter, idx) => {
              const isLetterGuessed = guessedLetters.includes(letter);
              const showChar = isLetterGuessed || isLost;

              return (
                <div
                  key={idx}
                  className={`w-9 h-11 sm:w-12 sm:h-14 rounded-2xl flex items-center justify-center text-lg sm:text-2xl font-black transition-all duration-300 border-2 ${
                    showChar
                      ? isLost && !isLetterGuessed
                        ? "bg-rose-950/80 border-rose-400 text-rose-300 animate-shake"
                        : "bg-cyan-500/20 border-cyan-400 text-white shadow-lg shadow-cyan-500/30 scale-105"
                      : "bg-slate-950/90 border-slate-700 text-transparent border-b-4 border-b-cyan-400"
                  }`}
                >
                  {showChar ? letter : "_"}
                </div>
              );
            })}
          </div>

          {/* HINT MESSAGE */}
          {revealedHint && (
            <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-bold text-center animate-fadeIn">
              💡 {revealedHint}
            </div>
          )}

          {/* WIN / LOSE BANNER */}
          {isWon && (
            <div className="p-4 rounded-2xl bg-emerald-950/90 border-2 border-emerald-400 text-emerald-100 flex flex-col sm:flex-row items-center justify-between gap-3 animate-pop-correct shadow-2xl shadow-emerald-500/30">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />
                <div>
                  <h3 className="font-black text-base uppercase">
                    🎉 Bravo ! C'est bien {currentCountry.name} {currentCountry.flagEmoji}
                  </h3>
                  <p className="text-xs text-emerald-200">
                    Capitale : <strong>{currentCountry.capital}</strong> • Superficie :{" "}
                    <strong>{currentCountry.area.toLocaleString()} km²</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleNextCountry}
                className="px-5 py-2.5 rounded-xl game-btn-3d-green text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-lg active:scale-95 whitespace-nowrap"
              >
                <span>Pays Suivant</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {isLost && !isWon && (
            <div className="p-4 rounded-2xl bg-rose-950/90 border-2 border-rose-400 text-rose-100 flex flex-col sm:flex-row items-center justify-between gap-3 animate-shake shadow-2xl shadow-rose-500/30">
              <div className="flex items-center gap-3">
                <XCircle className="w-8 h-8 text-rose-400 shrink-0" />
                <div>
                  <h3 className="font-black text-base uppercase">
                    Dommage ! C'était {currentCountry.name} {currentCountry.flagEmoji}
                  </h3>
                  <p className="text-xs text-rose-200">
                    Capitale : <strong>{currentCountry.capital}</strong> • Continent :{" "}
                    <strong>{currentCountry.continent}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleNextCountry}
                className="px-5 py-2.5 rounded-xl game-btn-3d-yellow text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-lg active:scale-95 whitespace-nowrap"
              >
                <span>Continuer</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* VIRTUAL KEYBOARD */}
          {!isWon && !isLost && (
            <div className="space-y-1.5 pt-2">
              {KEYBOARD_ROWS.map((row, rIdx) => (
                <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
                  {row.map((char) => {
                    const isGuessed = guessedLetters.includes(char);
                    const isCorrect = isGuessed && targetWord.includes(char);
                    const isWrong = isGuessed && !targetWord.includes(char);

                    let keyStyle =
                      "bg-[#0e2254] hover:bg-[#1a3a85] text-white border-blue-400/30 shadow";
                    if (isCorrect) {
                      keyStyle =
                        "bg-emerald-600 border-emerald-300 text-white cursor-default opacity-80";
                    } else if (isWrong) {
                      keyStyle =
                        "bg-slate-900/60 border-slate-800 text-slate-600 cursor-not-allowed opacity-30";
                    }

                    return (
                      <button
                        key={char}
                        type="button"
                        disabled={isGuessed}
                        onClick={() => guessLetter(char)}
                        className={`w-8 h-10 sm:w-11 sm:h-12 rounded-xl text-xs sm:text-base font-black border transition-all duration-150 flex items-center justify-center cursor-pointer active:scale-95 ${keyStyle}`}
                      >
                        {char}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {/* ACTIONS TOOLBAR */}
          {!isWon && !isLost && (
            <div className="flex items-center justify-between pt-2 border-t border-blue-400/20">
              <button
                type="button"
                onClick={handleUseHint}
                disabled={Boolean(revealedHint)}
                className={`px-3.5 py-2 rounded-2xl border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer active:scale-95 ${
                  revealedHint
                    ? "bg-slate-900 border-slate-800 text-slate-600 opacity-50 cursor-not-allowed"
                    : "bg-amber-500/20 hover:bg-amber-500/30 border-amber-400 text-amber-300 shadow-md"
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Indice Gratuit</span>
              </button>

              <button
                type="button"
                onClick={handleNextCountry}
                className="px-3.5 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold transition cursor-pointer"
              >
                Passer ce pays ⏭️
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
