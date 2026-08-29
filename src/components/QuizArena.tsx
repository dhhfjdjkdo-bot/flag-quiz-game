import React, { useState, useEffect, useRef } from "react";
import { QuizQuestion, GameSettings, UserAccount, PlayerScoreState, SpeedMode, Team2v2MatchState, TeamPlayerInfo } from "../types";
import { sounds } from "../utils/sound";
import { useTranslation } from "../utils/i18n";
import { Flag3D } from "./Flag3D";
import { getOfflineScenicArt, getOfflineFlagDataUri } from "../utils/offlineImageGenerator";
import { getQuestionIllustration } from "../utils/questionIllustrations";
import {
  Clock,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  Bot,
  Flame,
  ShieldCheck,
  Globe,
  Zap,
  HelpCircle,
  Scissors,
  Lightbulb,
  FastForward,
  Heart,
  Volume2,
  VolumeX,
  X,
  Share2,
  Shield,
  MessageCircle,
  Users,
  Maximize2,
  Minimize2,
} from "lucide-react";

interface QuizArenaProps {
  user: UserAccount;
  settings: GameSettings;
  questions: QuizQuestion[];
  opponent: PlayerScoreState;
  teamMatchState?: Team2v2MatchState | null;
  onFinishGame: (
    playerScore: PlayerScoreState,
    opponentScore: PlayerScoreState,
    answersHistory: any[],
    teamMatchState?: Team2v2MatchState
  ) => void;
  onExit: () => void;
}

export const QuizArena: React.FC<QuizArenaProps> = ({
  user,
  settings,
  questions,
  opponent: initialOpponent,
  teamMatchState: initialTeamMatchState,
  onFinishGame,
  onExit,
}) => {
  const { t } = useTranslation();
  const is2v2 = settings.mode === "team_2v2" || !!initialTeamMatchState;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(settings.timePerQuestion);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [aiReaction, setAiReaction] = useState<string>("");
  const [aiAnsweredIndex, setAiAnsweredIndex] = useState<number | null>(null);

  // 2v2 specific state
  const [teamState, setTeamState] = useState<Team2v2MatchState | null>(() => {
    if (initialTeamMatchState) return initialTeamMatchState;
    if (is2v2) {
      return {
        teamBlue: {
          name: "Équipe Bleue 🔵",
          players: [
            {
              id: user.id,
              pseudo: user.pseudo,
              avatar: user.avatar,
              title: user.title,
              country: user.country,
              score: 0,
              combo: 0,
              highestCombo: 0,
              team: "blue",
              isUser: true,
            },
            {
              id: "ally_1",
              pseudo: "Léa_Geo",
              avatar: "🧭",
              title: "Cartographe Royale",
              country: "France 🇫🇷",
              score: 0,
              combo: 0,
              highestCombo: 0,
              team: "blue",
            },
          ],
          totalScore: 0,
        },
        teamRed: {
          name: "Équipe Rouge 🔴",
          players: [
            {
              id: "opp_1",
              pseudo: "Tarik_Ibn",
              avatar: "🦁",
              title: "Chasseur d'Empires",
              country: "Maroc 🇲🇦",
              score: 0,
              combo: 0,
              highestCombo: 0,
              team: "red",
            },
            {
              id: "opp_2",
              pseudo: "Marco_Polo_99",
              avatar: "⛵",
              title: "Navigateur des Mers",
              country: "Italie 🇮🇹",
              score: 0,
              combo: 0,
              highestCombo: 0,
              team: "red",
            },
          ],
          totalScore: 0,
        },
      };
    }
    return null;
  });

  const [teamSynergyActive, setTeamSynergyActive] = useState(false);
  const [teammateActivity, setTeammateActivity] = useState<string | null>(null);
  const [teammateReaction, setTeammateReaction] = useState<string>("");
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Monitor fullscreen change in Quiz Arena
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
      console.log("Fullscreen request error in arena:", e);
    }
  };

  // Speed Mode state ("flash" = 0.35s instant auto-advance, "fast" = 0.8s, "manual" = click next)
  const [speedMode, setSpeedMode] = useState<SpeedMode>(settings.speedMode || "flash");

  // Jokers state (Power-ups classic Google Play style)
  const [jokers, setJokers] = useState<{ fiftyFifty: number; hint: number; skip: number }>({
    fiftyFifty: 2,
    hint: 2,
    skip: 2,
  });
  const [disabledOptions, setDisabledOptions] = useState<number[]>([]);
  const [activeHint, setActiveHint] = useState<string | null>(null);

  // Lives (3 Hearts arcade mode)
  const [lives, setLives] = useState(3);

  // Score states
  const [playerState, setPlayerState] = useState<PlayerScoreState>({
    id: user.id,
    pseudo: user.pseudo,
    avatar: user.avatar,
    title: user.title,
    score: 0,
    combo: 0,
    highestCombo: 0,
    country: user.country,
  });

  const [opponentState, setOpponentState] = useState<PlayerScoreState>(initialOpponent);
  const [answersHistory, setAnswersHistory] = useState<any[]>([]);

  const playerStateRef = useRef<PlayerScoreState>(playerState);
  const opponentStateRef = useRef<PlayerScoreState>(opponentState);
  const answersHistoryRef = useRef<any[]>(answersHistory);
  const teamStateRef = useRef<Team2v2MatchState | null>(teamState);

  // Keep refs in sync
  useEffect(() => {
    playerStateRef.current = playerState;
  }, [playerState]);

  useEffect(() => {
    opponentStateRef.current = opponentState;
  }, [opponentState]);

  useEffect(() => {
    answersHistoryRef.current = answersHistory;
  }, [answersHistory]);

  useEffect(() => {
    teamStateRef.current = teamState;
  }, [teamState]);

  const currentQ = questions[currentIndex];
  const timerRef = useRef<any>(null);
  const autoNextTimeoutRef = useRef<any>(null);

  // Reset state on new question
  useEffect(() => {
    setTimeLeft(settings.timePerQuestion);
    setSelectedOption(null);
    setIsAnswered(false);
    setAiReaction("");
    setAiAnsweredIndex(null);
    setDisabledOptions([]);
    setActiveHint(null);
    setTeamSynergyActive(false);
    setTeammateActivity(null);

    if (autoNextTimeoutRef.current) {
      clearTimeout(autoNextTimeoutRef.current);
    }

    // Opponent response simulation
    const opponentReactionTimeout = setTimeout(() => {
      handleOpponentsTurn();
    }, (Math.random() * 1.5 + 0.8) * 1000);

    return () => {
      clearTimeout(opponentReactionTimeout);
      if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
    };
  }, [currentIndex]);

  // Main countdown timer
  useEffect(() => {
    if (isAnswered) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleTimeExpired();
          return 0;
        }
        if (prev <= 4) {
          sounds.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [isAnswered, currentIndex]);

  // Handle Opponent & Teammate 2v2 Simulation
  const handleOpponentsTurn = () => {
    if (!currentQ || isAnswered) return;

    if (!is2v2) {
      // 1v1 Mode
      let isCorrect = false;
      let chosen = 0;
      const accuracy =
        settings.aiPersonality === "legendaire"
          ? 0.96
          : settings.aiPersonality === "extreme"
          ? 0.92
          : settings.aiPersonality === "debutante"
          ? 0.65
          : 0.82;

      isCorrect = Math.random() < accuracy;
      if (isCorrect) {
        chosen = currentQ.correctAnswerIndex;
      } else {
        const wrong = [0, 1, 2, 3].filter((i) => i !== currentQ.correctAnswerIndex);
        chosen = wrong[Math.floor(Math.random() * wrong.length)];
      }

      setAiAnsweredIndex(chosen);

      if (isCorrect) {
        const timeBonus = Math.round(timeLeft * 10);
        const points = 100 + timeBonus;
        setOpponentState((prev) => ({
          ...prev,
          score: prev.score + points,
          combo: prev.combo + 1,
          highestCombo: Math.max(prev.highestCombo, prev.combo + 1),
        }));
        setAiReaction("Drapeau identifié avec succès !");
      } else {
        setOpponentState((prev) => ({
          ...prev,
          combo: 0,
        }));
        setAiReaction("Aïe, piège visuel bien conçu !");
      }
    } else {
      // 2v2 Mode: Teammate + Opponent 1 + Opponent 2 simulation
      const allyCorrect = Math.random() < 0.85;
      const opp1Correct = Math.random() < 0.80;
      const opp2Correct = Math.random() < 0.78;

      const allyPoints = allyCorrect ? Math.round(100 + timeLeft * 10) : 0;
      const opp1Points = opp1Correct ? Math.round(100 + timeLeft * 9) : 0;
      const opp2Points = opp2Correct ? Math.round(100 + timeLeft * 8) : 0;

      if (allyCorrect) {
        setTeammateActivity(`🤝 Votre allié a validé la bonne réponse (+${allyPoints} pts) !`);
      } else {
        setTeammateActivity("🤝 Votre allié a hésité sur ce drapeau.");
      }

      setTeamState((prev) => {
        if (!prev) return prev;
        const ally = prev.teamBlue.players[1];
        const newAllyScore = ally.score + allyPoints;
        const newAllyCombo = allyCorrect ? ally.combo + 1 : 0;

        const opp1 = prev.teamRed.players[0];
        const opp2 = prev.teamRed.players[1];

        const updatedOpp1: TeamPlayerInfo = {
          ...opp1,
          score: opp1.score + opp1Points,
          combo: opp1Correct ? opp1.combo + 1 : 0,
        };

        const updatedOpp2: TeamPlayerInfo = {
          ...opp2,
          score: opp2.score + opp2Points,
          combo: opp2Correct ? opp2.combo + 1 : 0,
        };

        const redTotal = updatedOpp1.score + updatedOpp2.score;

        return {
          teamBlue: {
            ...prev.teamBlue,
            players: [prev.teamBlue.players[0], { ...ally, score: newAllyScore, combo: newAllyCombo }],
            totalScore: prev.teamBlue.players[0].score + newAllyScore,
          },
          teamRed: {
            ...prev.teamRed,
            players: [updatedOpp1, updatedOpp2],
            totalScore: redTotal,
          },
        };
      });

      // Update standard opponent state as Red Team leader
      setOpponentState((prev) => ({
        ...prev,
        score: prev.score + opp1Points + opp2Points,
        combo: opp1Correct ? prev.combo + 1 : 0,
      }));
    }
  };

  // Next Question trigger
  const handleNextQuestion = () => {
    if (autoNextTimeoutRef.current) {
      clearTimeout(autoNextTimeoutRef.current);
    }
    sounds.playClick();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      onFinishGame(playerStateRef.current, opponentStateRef.current, answersHistoryRef.current, teamStateRef.current || undefined);
    }
  };

  // Select Option Handler with Fast Direct Transition & 2v2 Synergy
  const handleSelectOption = (index: number) => {
    if (isAnswered || !currentQ || disabledOptions.includes(index)) return;

    clearInterval(timerRef.current);
    setSelectedOption(index);
    setIsAnswered(true);

    const isCorrect = index === currentQ.correctAnswerIndex;

    let roundScore = 0;
    let newCombo = 0;
    if (isCorrect) {
      sounds.playCorrect();
      const timeBonus = Math.round(timeLeft * 15);
      const comboMultiplier = 1 + playerState.combo * 0.25;
      roundScore = Math.round((100 + timeBonus) * comboMultiplier);

      if (is2v2) {
        // Bonus synergy in 2v2
        const synergyBonus = Math.round(roundScore * 0.5);
        roundScore += synergyBonus;
        setTeamSynergyActive(true);
      }

      newCombo = playerState.combo + 1;
      setPlayerState((prev) => {
        const next = {
          ...prev,
          score: prev.score + roundScore,
          combo: newCombo,
          highestCombo: Math.max(prev.highestCombo, newCombo),
        };
        playerStateRef.current = next;
        return next;
      });

      // Update Team Blue state in 2v2
      if (is2v2) {
        setTeamState((prev) => {
          if (!prev) return prev;
          const userP = prev.teamBlue.players[0];
          const allyP = prev.teamBlue.players[1];
          const updatedUser: TeamPlayerInfo = {
            ...userP,
            score: userP.score + roundScore,
            combo: newCombo,
            highestCombo: Math.max(userP.highestCombo, newCombo),
            lastAnswerCorrect: true,
          };
          const nextTeam = {
            ...prev,
            teamBlue: {
              ...prev.teamBlue,
              players: [updatedUser, allyP],
              totalScore: updatedUser.score + allyP.score,
            },
          };
          teamStateRef.current = nextTeam;
          return nextTeam;
        });
      }
    } else {
      sounds.playWrong();
      setLives((prev) => Math.max(0, prev - 1));
      setPlayerState((prev) => {
        const next = {
          ...prev,
          combo: 0,
        };
        playerStateRef.current = next;
        return next;
      });
    }

    // Save history
    const historyItem = {
      question: currentQ.question,
      options: currentQ.options,
      correctIndex: currentQ.correctAnswerIndex,
      userIndex: index,
      isCorrect,
      explanation: currentQ.explanation,
      flagEmoji: currentQ.flagEmoji,
      countryCode: currentQ.countryCode,
      googleVerified: currentQ.googleVerified ?? true,
    };

    setAnswersHistory((prev) => {
      const nextHistory = [...prev, historyItem];
      answersHistoryRef.current = nextHistory;
      return nextHistory;
    });

    const isMatchEnd = currentIndex + 1 >= questions.length;

    // Fast direct change in Flash & Fast modes
    if (speedMode === "flash") {
      autoNextTimeoutRef.current = setTimeout(() => {
        if (!isMatchEnd) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          onFinishGame(
            playerStateRef.current,
            opponentStateRef.current,
            answersHistoryRef.current,
            teamStateRef.current || undefined
          );
        }
      }, 380);
    } else if (speedMode === "fast") {
      autoNextTimeoutRef.current = setTimeout(() => {
        if (!isMatchEnd) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          onFinishGame(
            playerStateRef.current,
            opponentStateRef.current,
            answersHistoryRef.current,
            teamStateRef.current || undefined
          );
        }
      }, 850);
    }
  };

  const handleTimeExpired = () => {
    if (isAnswered || !currentQ) return;
    setIsAnswered(true);
    setSelectedOption(-1);
    sounds.playWrong();
    setLives((prev) => Math.max(0, prev - 1));

    setPlayerState((prev) => {
      const next = {
        ...prev,
        combo: 0,
      };
      playerStateRef.current = next;
      return next;
    });

    const historyItem = {
      question: currentQ.question,
      options: currentQ.options,
      correctIndex: currentQ.correctAnswerIndex,
      userIndex: -1,
      isCorrect: false,
      explanation: currentQ.explanation,
      flagEmoji: currentQ.flagEmoji,
      countryCode: currentQ.countryCode,
      googleVerified: currentQ.googleVerified ?? true,
    };

    setAnswersHistory((prev) => {
      const nextHistory = [...prev, historyItem];
      answersHistoryRef.current = nextHistory;
      return nextHistory;
    });

    const isMatchEnd = currentIndex + 1 >= questions.length;

    if (speedMode === "flash") {
      autoNextTimeoutRef.current = setTimeout(() => {
        if (!isMatchEnd) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          onFinishGame(
            playerStateRef.current,
            opponentStateRef.current,
            answersHistoryRef.current,
            teamStateRef.current || undefined
          );
        }
      }, 600);
    }
  };

  // Jokers
  const handleUse5050 = () => {
    if (jokers.fiftyFifty <= 0 || isAnswered || !currentQ) return;
    sounds.playClick();
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== currentQ.correctAnswerIndex);
    const shuffledWrong = wrongIndices.sort(() => 0.5 - Math.random());
    const toDisable = shuffledWrong.slice(0, 2);

    setDisabledOptions(toDisable);
    setJokers((prev) => ({ ...prev, fiftyFifty: prev.fiftyFifty - 1 }));
  };

  const handleUseHint = () => {
    if (jokers.hint <= 0 || isAnswered || !currentQ) return;
    sounds.playClick();
    const correctText = currentQ.options[currentQ.correctAnswerIndex];
    const hintMsg = currentQ.hint || `Le nom du pays commence par la lettre "${correctText.charAt(0)}" !`;
    setActiveHint(hintMsg);
    setJokers((prev) => ({ ...prev, hint: prev.hint - 1 }));
  };

  const handleUseSkip = () => {
    if (jokers.skip <= 0 || !currentQ) return;
    sounds.playClick();
    setJokers((prev) => ({ ...prev, skip: prev.skip - 1 }));
    handleNextQuestion();
  };

  // Quick Emote Ping for 2v2 Teammate
  const handleSendPing = (text: string) => {
    sounds.playClick();
    setTeammateReaction(`Vous : « ${text} »`);
    setTimeout(() => {
      const answers = ["🔥 On est ensemble !", "👑 Bien joué partenaire !", "⚡ On assure !"];
      setTeammateReaction(`Allié : « ${answers[Math.floor(Math.random() * answers.length)]} »`);
    }, 800);
    setTimeout(() => setTeammateReaction(""), 3500);
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAnswered) {
        if (e.key === "Enter" || e.key === " ") {
          handleNextQuestion();
        }
        return;
      }

      if (e.key === "1" || e.key.toLowerCase() === "a") handleSelectOption(0);
      if (e.key === "2" || e.key.toLowerCase() === "b") handleSelectOption(1);
      if (e.key === "3" || e.key.toLowerCase() === "c") handleSelectOption(2);
      if (e.key === "4" || e.key.toLowerCase() === "d") handleSelectOption(3);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAnswered, currentIndex]);

  if (!currentQ) return null;

  const isLastQuestion = currentIndex + 1 >= questions.length;
  const progressPercent = ((currentIndex + 1) / questions.length) * 100;

  // Calculate 2v2 scores
  const blueScore = teamState ? teamState.teamBlue.totalScore : playerState.score;
  const redScore = teamState ? teamState.teamRed.totalScore : opponentState.score;
  const totalBoth = blueScore + redScore || 1;
  const bluePercent = Math.max(15, Math.min(85, (blueScore / totalBoth) * 100));

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-3 sm:py-5 space-y-4 animate-fadeIn select-none">
      {/* 1. Google Play Style Top Bar in Blue Theme */}
      <div className="flex items-center justify-between gap-2 p-3 rounded-2xl game-blue-bar shadow-xl">
        {/* Exit & Lives */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            className="w-8 h-8 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center cursor-pointer transition active:scale-95"
            title="Quitter la partie"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Hearts / Lives */}
          <div className="flex items-center gap-1 bg-slate-950/80 px-2.5 py-1 rounded-xl border border-slate-800">
            {[1, 2, 3].map((heart) => (
              <span
                key={heart}
                className={`text-sm transition-transform ${
                  heart <= lives ? "text-rose-500 scale-100" : "text-slate-700 scale-90 opacity-40"
                }`}
              >
                ❤️
              </span>
            ))}
          </div>
        </div>

        {/* Level / Progress pill */}
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-slate-950/90 border border-cyan-400/50 text-cyan-300 font-black text-xs sm:text-sm font-mono-stat flex items-center gap-1.5 shadow-inner">
            <span>🚩</span>
            <span>
              {currentIndex + 1} / {questions.length}
            </span>
          </span>

          {/* Streak / Synergy Flame in Electric Cyan & Blue */}
          {teamSynergyActive ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-600 text-slate-950 font-black text-xs shadow-md shadow-cyan-500/30 animate-pulse font-heading">
              <Zap className="w-3.5 h-3.5 fill-slate-950" />
              <span>SYNERGIE +50%</span>
            </span>
          ) : playerState.combo >= 2 ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-500 text-slate-950 font-black text-xs shadow-md shadow-cyan-500/30 animate-pulse font-heading">
              <Zap className="w-3.5 h-3.5 fill-slate-950" />
              <span>x{playerState.combo} SÉRIE</span>
            </span>
          ) : null}
        </div>

        {/* Speed Toggle Switch & Fullscreen Control */}
        <div className="flex items-center gap-1.5">
          {/* Fullscreen Button */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="w-8 h-8 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-cyan-300 hover:text-white flex items-center justify-center cursor-pointer transition active:scale-95 shrink-0"
            title={isFullscreen ? "Quitter le plein écran" : "Mode Plein Écran (Masquer le haut)"}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playClick();
              setSpeedMode((prev) => (prev === "flash" ? "fast" : prev === "fast" ? "manual" : "flash"));
            }}
            className={`px-2.5 py-1 rounded-xl text-xs font-black flex items-center gap-1.5 border transition cursor-pointer active:scale-95 ${
              speedMode === "flash"
                ? "bg-cyan-500 text-slate-950 border-cyan-300 shadow-md shadow-cyan-500/30"
                : speedMode === "fast"
                ? "bg-blue-600 text-white border-blue-400"
                : "bg-slate-900 text-slate-300 border-slate-700"
            }`}
            title="Vitesse de passage au drapeau suivant"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">
              {speedMode === "flash" ? "⚡ Éclair (Direct)" : speedMode === "fast" ? "🏎️ Rapide (0.8s)" : "⏸️ Manuel"}
            </span>
            <span className="sm:hidden">{speedMode === "flash" ? "⚡ Direct" : speedMode === "fast" ? "🏎️ 0.8s" : "⏸️"}</span>
          </button>
        </div>
      </div>

      {/* 2. Duel / 2v2 Team Score Header */}
      {is2v2 && teamState ? (
        /* 2v2 TEAM SCOREBOARD */
        <div className="p-3.5 rounded-2xl glass-panel border-2 border-blue-500/40 shadow-xl space-y-2.5">
          <div className="flex items-center justify-between">
            {/* Blue Team Score (Left) */}
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-400/50 flex items-center justify-center text-xl shadow-md">
                🛡️
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-xs text-blue-300 uppercase tracking-wider">Équipe Bleue</span>
                  <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-blue-500 text-slate-950">VOUS</span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-amber-400 font-mono-stat text-base sm:text-lg font-black">
                    {blueScore.toLocaleString()} pts
                  </span>
                  <span className="text-[10px] text-slate-400 hidden sm:inline">
                    ({teamState.teamBlue.players[0].pseudo} & {teamState.teamBlue.players[1].pseudo})
                  </span>
                </div>
              </div>
            </div>

            {/* Time Countdown Pill in Center */}
            <div
              className={`px-3 py-1 rounded-xl border flex items-center gap-1.5 font-mono text-sm font-black ${
                timeLeft <= 4
                  ? "bg-rose-500/20 border-rose-500 text-rose-300 animate-bounce"
                  : "bg-slate-900 border-slate-800 text-emerald-400"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{timeLeft}s</span>
            </div>

            {/* Red Team Score (Right) */}
            <div className="flex items-center gap-2.5 text-right">
              <div>
                <span className="font-black text-xs text-rose-300 uppercase tracking-wider block">Équipe Rouge</span>
                <div className="flex items-center justify-end gap-2 mt-0.5">
                  <span className="text-[10px] text-slate-400 hidden sm:inline">
                    ({teamState.teamRed.players[0].pseudo} & {teamState.teamRed.players[1].pseudo})
                  </span>
                  <span className="text-rose-400 font-mono-stat text-base sm:text-lg font-black">
                    {redScore.toLocaleString()} pts
                  </span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-rose-600/30 border border-rose-400/50 flex items-center justify-center text-xl shadow-md">
                ⚔️
              </div>
            </div>
          </div>

          {/* 2v2 Tug-of-war bar */}
          <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-800 flex">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-l-full transition-all duration-300"
              style={{ width: `${bluePercent}%` }}
            />
            <div
              className="h-full bg-gradient-to-r from-rose-500 to-red-600 rounded-r-full transition-all duration-300"
              style={{ width: `${100 - bluePercent}%` }}
            />
          </div>

          {/* 2v2 Teammate live activity ticker & emote pings */}
          <div className="flex items-center justify-between gap-2 pt-1 text-[11px] border-t border-slate-800/80">
            <span className="text-blue-300 font-bold truncate">
              {teammateActivity || `🤝 Votre allié : ${teamState.teamBlue.players[1].pseudo} (${teamState.teamBlue.players[1].country})`}
            </span>

            {/* Quick Cheer Emotes */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleSendPing("Bien joué partenaire !")}
                className="px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[10px] font-bold transition cursor-pointer"
              >
                👏 Bien joué
              </button>
              <button
                type="button"
                onClick={() => handleSendPing("On mène la partie !")}
                className="px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[10px] font-bold transition cursor-pointer"
              >
                🔥 On mène
              </button>
            </div>
          </div>

          {teammateReaction && (
            <div className="p-1.5 rounded-lg bg-blue-950/90 text-blue-200 text-xs font-bold text-center border border-blue-500/40 animate-fadeIn">
              {teammateReaction}
            </div>
          )}
        </div>
      ) : (
        /* 1v1 STANDARD SCOREBOARD */
        <div className="p-3 rounded-2xl glass-panel border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-black">
            {/* Player score */}
            <div className="flex items-center gap-2">
              <span className="text-xl">{playerState.avatar}</span>
              <div>
                <span className="text-white block truncate max-w-[110px] sm:max-w-[160px]">{playerState.pseudo}</span>
                <span className="text-amber-400 font-mono-stat text-sm font-black">{playerState.score} pts</span>
              </div>
            </div>

            {/* Time Countdown Pill */}
            <div
              className={`px-3 py-1 rounded-xl border flex items-center gap-1.5 font-mono text-sm font-black ${
                timeLeft <= 4
                  ? "bg-rose-500/20 border-rose-500 text-rose-300 animate-bounce"
                  : "bg-slate-900 border-slate-800 text-emerald-400"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{timeLeft}s</span>
            </div>

            {/* Opponent score */}
            <div className="flex items-center gap-2 text-right">
              <div>
                <span className="text-slate-300 block truncate max-w-[110px] sm:max-w-[160px]">
                  {opponentState.pseudo}
                </span>
                <span className="text-sky-400 font-mono-stat text-sm font-black">{opponentState.score} pts</span>
              </div>
              <span className="text-xl">{opponentState.avatar}</span>
            </div>
          </div>

          {/* Progress Bar in Blue/Cyan */}
          <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden p-0.5 border border-blue-900/80">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-600 transition-all duration-300 shadow-md shadow-cyan-500/50"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* 3. Google Play Store Format: Hero Flag Card in Center (Blue Theme) */}
      <div className="relative rounded-3xl p-5 sm:p-7 glass-panel border-2 border-cyan-400/40 shadow-2xl space-y-4 text-center overflow-hidden">
        {/* Flag Top Glow */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-72 h-36 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Question Title Header */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-black uppercase tracking-wider text-cyan-300 bg-cyan-500/10 px-3 py-0.5 rounded-full border border-cyan-400/30 inline-block shadow-sm">
            {currentQ.category === "flags"
              ? `${t("flags", "Drapeaux du Monde")} 🚩`
              : currentQ.category === "capitals"
              ? `${t("capitals", "Capitales du Monde")} 🏛️`
              : currentQ.category === "empires"
              ? `${t("empires", "Grands Empires & Histoire")} 👑`
              : currentQ.category === "surface_population"
              ? `${t("surfaceAndPopulation", "Superficies & Records Mondiaux")} 📐`
              : currentQ.category === "rivers_mountains"
              ? `${t("riversAndMountains", "Cartes & Géographie Physique")} 🗺️`
              : currentQ.category === "culture_generale"
              ? `${t("worldMonuments", "Lieux & Merveilles du Monde")} 🗽`
              : `${t("generalKnowledge", "Culture & Géographie")} 🌐`}
          </span>
          <h2 className="text-lg sm:text-2xl font-black text-white leading-tight font-heading max-w-2xl mx-auto drop-shadow">
            {currentQ.question}
          </h2>
        </div>

        {/* Thematic Media / Visual Display with 3D Flags, Authentic Monument Photos & Historical Maps */}
        {(() => {
          // Case 1: Pure Flags mode - Mystery Flag (No Leaking Text)
          if (currentQ.category === "flags" && (currentQ.countryCode || currentQ.flagImage)) {
            return (
              <div className="flex flex-col items-center justify-center py-2">
                <div className="w-full max-w-xs sm:max-w-sm mx-auto relative group">
                  <div className="space-y-1">
                    <Flag3D
                      countryCode={currentQ.countryCode}
                      flagUrl={currentQ.flagImage || (currentQ.countryCode ? `https://flagcdn.com/w640/${currentQ.countryCode.toLowerCase()}.png` : undefined)}
                      aspectRatio="compact"
                      hideBadge={true}
                      className="shadow-2xl"
                    />
                    <div className="flex items-center justify-center px-2 text-[10px] text-cyan-300/80 font-bold">
                      <span>🚩 {t("mysteryFlag", "Drapeau Mystère")}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          // Case 2: Capitals
          if (currentQ.category === "capitals") {
            // Mode "capital_of_country" (e.g. "Quelle est la capitale du Bahreïn ?"): Show Bahrain Flag as requested!
            if (currentQ.capitalQuestionMode === "capital_of_country" && (currentQ.countryCode || currentQ.flagImage)) {
              return (
                <div className="flex flex-col items-center justify-center py-2">
                  <div className="w-full max-w-xs sm:max-w-sm mx-auto relative group">
                    <div className="space-y-1">
                      <Flag3D
                        countryCode={currentQ.countryCode}
                        flagUrl={currentQ.flagImage}
                        aspectRatio="compact"
                        hideBadge={true}
                        className="shadow-2xl"
                      />
                    </div>
                  </div>
                </div>
              );
            }
            // Mode "country_of_capital" (e.g. "De quel pays Manama est-elle la capitale ?"):
            // USER STRICT DIRECTIVE: Do not show anything, no icon, and remove the frame completely!
            return null;
          }

          // Case 3: Geography, Rivers, Mountains, Monuments, Empires, Discoveries, Nature & Records
          if (
            currentQ.category === "rivers_mountains" ||
            currentQ.category === "surface_population" ||
            currentQ.category === "culture_generale" ||
            currentQ.category === "empires" ||
            currentQ.category === "discoveries" ||
            currentQ.category === "history" ||
            currentQ.mediaType === "monument" ||
            currentQ.mediaType === "empire_flag" ||
            currentQ.mediaType === "history_art" ||
            currentQ.mediaType === "explorer_art"
          ) {
            // Instant zero-delay vector illustration tailored uniquely to this question
            const customIllustration = getQuestionIllustration(currentQ);

            return (
              <div className="flex flex-col items-center justify-center py-2">
                <div className="w-full max-w-sm sm:max-w-md mx-auto rounded-2xl overflow-hidden border-2 border-cyan-400/40 shadow-2xl bg-slate-950/90 relative group">
                  <img
                    src={customIllustration}
                    alt={currentQ.question}
                    className="w-full h-44 sm:h-52 object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="eager"
                  />
                  {/* Verified Indicator Badge */}
                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-slate-950/80 backdrop-blur-md border border-cyan-400/50 text-[10px] font-black text-cyan-300 flex items-center gap-1 shadow">
                    <span>{currentQ.flagEmoji || "🗺️"}</span>
                    <span>HD 100%</span>
                  </div>
                </div>
              </div>
            );
          }

          // Default: Nothing or clean minimal layout
          return null;
        })()}

        {/* Active Hint Banner */}
        {activeHint && (
          <div className="p-2.5 rounded-xl bg-blue-950/80 border border-cyan-400/40 text-cyan-200 text-xs font-semibold animate-fadeIn flex items-center justify-center gap-2">
            <Lightbulb className="w-4 h-4 text-cyan-300 shrink-0" />
            <span>{activeHint}</span>
          </div>
        )}

        {/* 4. Google Play Jokers / Power-ups Toolbar in Blue Theme */}
        <div className="flex items-center justify-center gap-2 pt-1">
          {/* 50/50 Joker */}
          <button
            type="button"
            disabled={jokers.fiftyFifty <= 0 || isAnswered}
            onClick={handleUse5050}
            className={`px-3 py-1.5 rounded-xl border text-xs font-black flex items-center gap-1.5 transition cursor-pointer active:scale-95 ${
              jokers.fiftyFifty > 0 && !isAnswered
                ? "bg-[#102758] hover:bg-[#183980] border-cyan-400/50 text-cyan-300 shadow-sm"
                : "bg-slate-950 border-slate-850 text-slate-600 opacity-40 cursor-not-allowed"
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>50/50 ({jokers.fiftyFifty})</span>
          </button>

          {/* Google Hint Joker */}
          <button
            type="button"
            disabled={jokers.hint <= 0 || isAnswered || !!activeHint}
            onClick={handleUseHint}
            className={`px-3 py-1.5 rounded-xl border text-xs font-black flex items-center gap-1.5 transition cursor-pointer active:scale-95 ${
              jokers.hint > 0 && !isAnswered && !activeHint
                ? "bg-[#102758] hover:bg-[#183980] border-sky-400/50 text-sky-300 shadow-sm"
                : "bg-slate-950 border-slate-850 text-slate-600 opacity-40 cursor-not-allowed"
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>{t("hint", "Indice")} ({jokers.hint})</span>
          </button>

          {/* Skip Joker */}
          <button
            type="button"
            disabled={jokers.skip <= 0}
            onClick={handleUseSkip}
            className={`px-3 py-1.5 rounded-xl border text-xs font-black flex items-center gap-1.5 transition cursor-pointer active:scale-95 ${
              jokers.skip > 0
                ? "bg-[#102758] hover:bg-[#183980] border-blue-400/50 text-sky-200 shadow-sm"
                : "bg-slate-950 border-slate-850 text-slate-600 opacity-40 cursor-not-allowed"
            }`}
          >
            <FastForward className="w-3.5 h-3.5" />
            <span>{t("skip", "Passer")} ({jokers.skip})</span>
          </button>
        </div>

        {/* 5. 4 Large Play Store Choice Buttons (2x2 Grid) with Animated Feedback */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {currentQ.options.map((option, idx) => {
            const isCorrectIndex = idx === currentQ.correctAnswerIndex;
            const isSelectedByUser = selectedOption === idx;
            const isDisabledByJoker = disabledOptions.includes(idx);

            let buttonStyle =
              "bg-[#112a63] hover:bg-[#183b8a] border-2 border-blue-400/30 hover:border-cyan-400 text-white shadow-lg";
            let indicatorStyle = "bg-[#0b1b42] text-cyan-300 border-cyan-400/40";
            let animationClass = "";

            if (isDisabledByJoker) {
              buttonStyle = "bg-slate-950/40 border-slate-900 text-slate-700 opacity-20 cursor-not-allowed";
            } else if (isAnswered) {
              if (isCorrectIndex) {
                // User requirement: Always show the correct answer in animated vibrant green!
                buttonStyle =
                  "bg-emerald-600 hover:bg-emerald-600 border-2 border-emerald-300 text-white ring-4 ring-emerald-400/60 shadow-2xl shadow-emerald-500/50";
                indicatorStyle = "bg-emerald-800 text-white border-emerald-200 font-black";
                animationClass = "animate-pop-correct";
              } else if (isSelectedByUser) {
                // User requirement: If user clicked wrong option, turn it bold red with shake animation!
                buttonStyle =
                  "bg-rose-600 hover:bg-rose-600 border-2 border-rose-300 text-white ring-4 ring-rose-500/60 shadow-2xl shadow-rose-600/50";
                indicatorStyle = "bg-rose-800 text-white border-rose-200 font-black";
                animationClass = "animate-shake";
              } else {
                buttonStyle = "bg-slate-950/40 border-slate-900 text-slate-600 opacity-25";
              }
            }

            const letters = ["A", "B", "C", "D"];

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered || isDisabledByJoker}
                onClick={() => handleSelectOption(idx)}
                className={`p-4 sm:p-4.5 rounded-2xl border text-left transition-all duration-200 flex items-center justify-between gap-3 group relative cursor-pointer btn-tactile ${buttonStyle} ${animationClass}`}
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                  <span
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-xs font-black border transition shrink-0 shadow-inner ${indicatorStyle}`}
                  >
                    {letters[idx]}
                  </span>
                  <span className="font-extrabold text-xs sm:text-base leading-snug line-clamp-2 break-words flex-1">{option}</span>
                </div>

                {isAnswered && isCorrectIndex && (
                  <div className="flex items-center gap-1 shrink-0 animate-fadeIn">
                    <Sparkles className="w-4 h-4 text-emerald-200 animate-spin" style={{ animationDuration: '3s' }} />
                    <CheckCircle2 className="w-6 h-6 text-white shrink-0" />
                  </div>
                )}
                {isAnswered && isSelectedByUser && !isCorrectIndex && (
                  <XCircle className="w-6 h-6 text-white shrink-0 animate-fadeIn" />
                )}
              </button>
            );
          })}
        </div>

        {/* 6. Instant Feedback & Next Question Bar */}
        {isAnswered && (
          <div className="pt-3 border-t border-slate-800 space-y-3 animate-fadeIn">
            {/* Speed Notification */}
            {speedMode === "flash" && (
              <div className="flex items-center justify-center gap-2 text-xs text-amber-300 font-black animate-pulse">
                <Zap className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{t("autoNextFast", "Passage automatique à la question suivante...")}</span>
              </div>
            )}

            {/* Explanation card */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-blue-950/50 via-slate-900 to-[#0c1e48] border border-cyan-400/40 text-left shadow-lg">
              <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>{t("verifiedExplanation", "Explication Officielle 198")}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{currentQ.explanation}</p>
            </div>

            {/* Direct Next Button in 3D Green */}
            <button
              type="button"
              onClick={handleNextQuestion}
              className="w-full py-4 rounded-2xl font-black text-sm sm:text-base uppercase tracking-wider game-btn-3d-green text-white shadow-xl shadow-green-500/20 transition flex items-center justify-center gap-2.5 cursor-pointer btn-tactile font-heading"
            >
              <span>
                {isLastQuestion ? t("finishGameBtn", "Terminer & Voir le Classement") : `${t("nextQuestion", "Question Suivante")} ➔`}
              </span>
              <ArrowRight className="w-5 h-5 stroke-[3]" />
            </button>
          </div>
        )}
      </div>

      {/* 7. 1v1 Bot Reaction Bubble */}
      {!is2v2 && aiReaction && (
        <div className="flex items-center gap-2.5 text-xs text-indigo-200 bg-indigo-950/60 p-3 rounded-2xl border border-indigo-500/30 shadow-md">
          <Bot className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>
            <strong>{opponentState.pseudo} :</strong> "{aiReaction}"
          </span>
        </div>
      )}
    </div>
  );
};
