/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { UserAccount, GameSettings, QuizQuestion, PlayerScoreState, Team2v2MatchState } from "./types";
import { getInitialUser, saveUser } from "./utils/storage";
import { shuffleQuestionOptions } from "./utils/quizUtils";
import { STATIC_QUESTIONS } from "./data/staticQuestions";
import { generateRandomQuestionForCategory, generateQuestionsForLevel } from "./utils/dynamicQuestionGenerator";
import { SOYINKA_BOTS } from "./data/bots";
import { sounds } from "./utils/sound";
import { useTranslation } from "./utils/i18n";

import { LoadingScreen } from "./components/LoadingScreen";
import { WorldMapModal } from "./components/WorldMapModal";
import { Navbar } from "./components/Navbar";
import { GameSetup } from "./components/GameSetup";
import { MatchmakingLobby } from "./components/MatchmakingLobby";
import { QuizArena } from "./components/QuizArena";
import { RoundSummary } from "./components/RoundSummary";
import { UserAccountModal } from "./components/UserAccountModal";
import { LeaderboardModal } from "./components/LeaderboardModal";
import { EmpiresGuideModal } from "./components/EmpiresGuideModal";
import { ShareModal } from "./components/ShareModal";
import { AuthModal } from "./components/AuthModal";
import { AdminPanelModal } from "./components/AdminPanelModal";
import { SpinWheelModal } from "./components/SpinWheelModal";
import { CoinShopModal } from "./components/CoinShopModal";
import { VIPSubscriptionModal } from "./components/VIPSubscriptionModal";
import { DonationModal } from "./components/DonationModal";
import { FlagWordleGame } from "./components/FlagWordleGame";
import { Sprint60SecondsGame } from "./components/Sprint60SecondsGame";
import { HigherLowerGame } from "./components/HigherLowerGame";
import { DailyStreakModal } from "./components/DailyStreakModal";
import { getDailyStreak, recordDailyLogin } from "./utils/streak";
import { auth, fetchUserProfileFromFirestore, syncUserProfileToFirestore, listenToUserProfileRealtime, signOutReal } from "./utils/firebaseAuth";
import { logoutUserSession } from "./utils/storage";
import { onAuthStateChanged } from "firebase/auth";

export default function App() {
  const { language, t } = useTranslation();
  const [user, setUser] = useState<UserAccount>(() => getInitialUser());
  const [currentView, setCurrentView] = useState<"home" | "lobby" | "game" | "summary">("home");
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [dailyStreakCount, setDailyStreakCount] = useState<number>(() => {
    const updated = recordDailyLogin();
    return updated.currentStreak;
  });

  // Background music initialization on user interaction
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (!sounds.isMusicMuted) {
        sounds.startMusic();
      }
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
      window.removeEventListener("touchstart", handleFirstInteraction);
    };

    window.addEventListener("click", handleFirstInteraction, { once: true });
    window.addEventListener("keydown", handleFirstInteraction, { once: true });
    window.addEventListener("touchstart", handleFirstInteraction, { once: true });

    return () => {
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
      window.removeEventListener("touchstart", handleFirstInteraction);
    };
  }, []);
  const [isOffline, setIsOffline] = useState<boolean>(() => {
    try {
      return localStorage.getItem("soykgames_offline_mode") === "true";
    } catch {
      return false;
    }
  });

  const handleToggleOffline = () => {
    setIsOffline((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("soykgames_offline_mode", String(next));
      } catch {}
      return next;
    });
  };

  // Modals
  const [isWorldMapOpen, setIsWorldMapOpen] = useState(false);
  const [isDailyStreakOpen, setIsDailyStreakOpen] = useState(false);
  const [isWordleOpen, setIsWordleOpen] = useState(false);
  const [isSprint60sOpen, setIsSprint60sOpen] = useState(false);
  const [isHigherLowerOpen, setIsHigherLowerOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isEmpiresGuideOpen, setIsEmpiresGuideOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isSpinWheelOpen, setIsSpinWheelOpen] = useState(false);
  const [isCoinShopOpen, setIsCoinShopOpen] = useState(false);
  const [isVipModalOpen, setIsVipModalOpen] = useState(false);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);

  // Game active state with dynamic progressive level
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [gameSettings, setGameSettings] = useState<GameSettings>({
    mode: "solo_ai",
    category: "flags",
    questionCount: 10,
    timePerQuestion: 15,
    difficulty: "moyen",
    aiPersonality: "savante",
    level: 1,
    isOfflineMode: isOffline,
  });

  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [activeOpponent, setActiveOpponent] = useState<PlayerScoreState>({
    id: "sora_ai",
    pseudo: "Sora AI (Soyinka Studio)",
    avatar: "🦊",
    title: "Stratège des Drapeaux",
    score: 0,
    combo: 0,
    highestCombo: 0,
    isAi: true,
    country: "Soyinka Studio ⚡",
  });

  // 2v2 Active Team Match State
  const [activeTeamMatchState, setActiveTeamMatchState] = useState<Team2v2MatchState | null>(null);

  // End of match summary state
  const [finishedPlayerScore, setFinishedPlayerScore] = useState<PlayerScoreState | null>(null);
  const [finishedOpponentScore, setFinishedOpponentScore] = useState<PlayerScoreState | null>(null);
  const [finishedAnswersHistory, setFinishedAnswersHistory] = useState<any[]>([]);
  const [finishedTeamMatchState, setFinishedTeamMatchState] = useState<Team2v2MatchState | null>(null);

  // Subscribe to Firebase Auth changes to automatically restore real user account
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && firebaseUser.email) {
        const email = firebaseUser.email.toLowerCase();
        // Fetch cloud user profile if exists
        const cloudData = await fetchUserProfileFromFirestore(firebaseUser.uid);
        setUser((prev) => {
          const mergedUser: UserAccount = {
            ...prev,
            ...(cloudData || {}),
            id: firebaseUser.uid,
            email: email,
            pseudo: cloudData?.pseudo || firebaseUser.displayName || prev.pseudo || email.split("@")[0],
            avatar: cloudData?.avatar || (firebaseUser.photoURL ? "👑" : prev.avatar),
            role: email === "dhhfjdjkdo@gmail.com" || email === "admin@soykgames.com" ? "admin" : (cloudData?.role || prev.role || "user"),
            authProvider: (firebaseUser.providerData[0]?.providerId.includes("google") ? "google" : "email") as any,
            isBanned: cloudData?.isBanned !== undefined ? Boolean(cloudData.isBanned) : prev.isBanned,
            isVip: cloudData?.isVip !== undefined ? Boolean(cloudData.isVip) : prev.isVip,
            hasVipPass: cloudData?.isVip !== undefined ? Boolean(cloudData.isVip) : prev.hasVipPass,
            infiniteCoins: cloudData?.isVip !== undefined ? Boolean(cloudData.isVip) : prev.infiniteCoins,
          };
          saveUser(mergedUser);
          return mergedUser;
        });
      }
    });

    return () => unsubscribe();
  }, []);

  // Real-time Firestore & Server status listener for active user (Instant Ban / VIP reflection)
  useEffect(() => {
    if (!user.id && !user.email) return;

    // 1. Real-time Firestore document listener
    const unsubFirestore = listenToUserProfileRealtime(user.id, user.email, (cloudData) => {
      if (cloudData) {
        setUser((prev) => {
          const updated: UserAccount = {
            ...prev,
            isBanned: cloudData.isBanned !== undefined ? Boolean(cloudData.isBanned) : prev.isBanned,
            isVip: cloudData.isVip !== undefined ? Boolean(cloudData.isVip) : prev.isVip,
            hasVipPass: cloudData.isVip !== undefined ? Boolean(cloudData.isVip) : prev.hasVipPass,
            infiniteCoins: cloudData.isVip !== undefined ? Boolean(cloudData.isVip) : prev.infiniteCoins,
            role: cloudData.role || prev.role,
            xp: cloudData.xp !== undefined ? Number(cloudData.xp) : prev.xp,
            level: cloudData.level !== undefined ? Number(cloudData.level) : prev.level,
            coins: cloudData.isVip ? Math.max(prev.coins || 0, 99999) : (cloudData.coins !== undefined ? Number(cloudData.coins) : prev.coins),
          };
          saveUser(updated);
          return updated;
        });
      }
    });

    // 2. Periodic background status sync with server
    const checkServerStatus = async () => {
      if (!user.email) return;
      try {
        const res = await fetch(`/api/auth/status?email=${encodeURIComponent(user.email)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.found && data.user) {
            setUser((prev) => {
              if (
                prev.isBanned !== Boolean(data.user.isBanned) ||
                prev.isVip !== Boolean(data.user.isVip) ||
                (data.user.role && prev.role !== data.user.role)
              ) {
                const updated: UserAccount = {
                  ...prev,
                  isBanned: Boolean(data.user.isBanned),
                  isVip: Boolean(data.user.isVip),
                  hasVipPass: Boolean(data.user.isVip),
                  infiniteCoins: Boolean(data.user.isVip),
                  role: data.user.role || prev.role,
                };
                saveUser(updated);
                return updated;
              }
              return prev;
            });
          }
        }
      } catch {}
    };

    checkServerStatus();
    const interval = setInterval(checkServerStatus, 5000);

    return () => {
      unsubFirestore();
      clearInterval(interval);
    };
  }, [user.id, user.email]);

  // Prompt user to login/register on initial app open
  useEffect(() => {
    try {
      const hasOnboarded = localStorage.getItem("soykgames_auth_onboarded");
      if (!user.email && !hasOnboarded) {
        setIsAuthOpen(true);
      }
    } catch {}
  }, []);

  const handleToggleMute = () => {
    sounds.isMuted = !sounds.isMuted;
    setIsMuted(sounds.isMuted);
  };

  // Helper to trigger immersive fullscreen mode and hide browser top/URL bar
  const tryEnableFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else if ((document.documentElement as any).webkitRequestFullscreen) {
          (document.documentElement as any).webkitRequestFullscreen().catch(() => {});
        }
      }
    } catch {}
  };

  // Helper to select and prepare questions for a match with ZERO repetition and RANDOMIZED positions (A/B/C/D)
  const prepareQuestions = async (settings: GameSettings, level = 1): Promise<QuizQuestion[]> => {
    // Generate strictly unique questions for the specific level with 0 repetition across levels
    const levelQuestions = generateQuestionsForLevel(settings.category, level, settings.questionCount, language);

    // CRITICAL: Always randomize choices (A, B, C, D) so the correct answer is NEVER stuck on A!
    return levelQuestions.map((q) => shuffleQuestionOptions(q));
  };

  // Start Solo or Practice Game
  const handleStartGame = async (settings: GameSettings, targetLevel = 1) => {
    tryEnableFullscreen();
    setCurrentLevel(targetLevel);
    const updatedSettings = { ...settings, level: targetLevel, isOfflineMode: isOffline };
    setGameSettings(updatedSettings);
    setActiveTeamMatchState(null);
    setFinishedTeamMatchState(null);

    const chosenBot = SOYINKA_BOTS.find((b) => b.id === settings.aiPersonality) || SOYINKA_BOTS[1];

    let opponentName = chosenBot.name;
    let opponentAvatar = chosenBot.avatar;
    let opponentTitle = chosenBot.role;

    if (settings.mode === "practice") {
      opponentName = "Guide Géographique Zen";
      opponentAvatar = "🎯";
      opponentTitle = "Apprentissage Libre";
    }

    setActiveOpponent({
      id: "bot_" + chosenBot.id,
      pseudo: opponentName,
      avatar: opponentAvatar,
      title: opponentTitle,
      score: 0,
      combo: 0,
      highestCombo: 0,
      isAi: true,
      country: "Soyinka Studio ⚡",
    });

    const qList = await prepareQuestions(updatedSettings, targetLevel);
    setActiveQuestions(qList);
    setCurrentView("game");
  };

  // Handler to jump to the next level (e.g. Grand Empire 1 -> Grand Empire 2 -> Grand Empire 3 ...)
  const handleNextLevel = () => {
    const nextLevel = currentLevel + 1;
    handleStartGame(gameSettings, nextLevel);
  };

  // Online Matchmaking found (1v1)
  const handleMatchFound = async (opponentData: { pseudo: string; avatar: string; title: string; country: string }) => {
    tryEnableFullscreen();
    setActiveTeamMatchState(null);
    setFinishedTeamMatchState(null);
    setActiveOpponent({
      id: "online_player_" + Date.now(),
      pseudo: opponentData.pseudo,
      avatar: opponentData.avatar,
      title: opponentData.title,
      score: 0,
      combo: 0,
      highestCombo: 0,
      country: opponentData.country,
      isAi: false,
    });

    const qList = await prepareQuestions(gameSettings, currentLevel);
    setActiveQuestions(qList);
    setCurrentView("game");
  };

  // Online Matchmaking found (2v2 Team Battle)
  const handleMatchFound2v2 = async (match2v2: Team2v2MatchState) => {
    tryEnableFullscreen();
    setActiveTeamMatchState(match2v2);
    setFinishedTeamMatchState(null);

    const redCaptain = match2v2.teamRed.players[0];
    setActiveOpponent({
      id: redCaptain.id,
      pseudo: `Équipe Rouge (${redCaptain.pseudo})`,
      avatar: redCaptain.avatar,
      title: redCaptain.title,
      score: 0,
      combo: 0,
      highestCombo: 0,
      country: redCaptain.country,
      isAi: false,
      team: "red",
    });

    const qList = await prepareQuestions(gameSettings, currentLevel);
    setActiveQuestions(qList);
    setCurrentView("game");
  };

  // Finish match handler
  const handleFinishGame = (
    playerScore: PlayerScoreState,
    opponentScore: PlayerScoreState,
    history: any[],
    teamMatchState?: Team2v2MatchState
  ) => {
    const finalPlayer = playerScore || {
      id: user.id,
      pseudo: user.pseudo,
      avatar: user.avatar,
      title: user.title,
      score: 0,
      combo: 0,
      highestCombo: 0,
      country: user.country,
    };
    const finalOpponent = opponentScore || activeOpponent || {
      id: "opponent_bot",
      pseudo: "Challenger Virtuel",
      avatar: "🤖",
      title: "Rival Mondial",
      score: 0,
      combo: 0,
      highestCombo: 0,
      country: "Monde 🌐",
    };
    setFinishedPlayerScore(finalPlayer);
    setFinishedOpponentScore(finalOpponent);
    setFinishedAnswersHistory(history || []);
    setFinishedTeamMatchState(teamMatchState || null);
    setCurrentView("summary");
  };

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-game-blue-gradient text-slate-100 flex flex-col selection:bg-amber-500 selection:text-slate-950 font-sans">
      {/* 1. App Startup Loading Screen */}
      {isAppLoading && (
        <LoadingScreen onLoaded={() => setIsAppLoading(false)} />
      )}

      {/* 2. Top Navigation */}
      <Navbar
        user={user}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
        onOpenEmpiresGuide={() => setIsEmpiresGuideOpen(true)}
        onOpenWorldMap={() => setIsWorldMapOpen(true)}
        onOpenDailyStreak={() => setIsDailyStreakOpen(true)}
        onOpenFlagWordle={() => setIsWordleOpen(true)}
        onOpenSprint60s={() => setIsSprint60sOpen(true)}
        onOpenHigherLower={() => setIsHigherLowerOpen(true)}
        onOpenShare={() => setIsShareOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenCoinShop={() => setIsCoinShopOpen(true)}
        onOpenVip={() => setIsVipModalOpen(true)}
        onOpenDonation={() => setIsDonationModalOpen(true)}
        currentView={currentView}
        onGoHome={() => setCurrentView("home")}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        isOffline={isOffline}
        onToggleOffline={handleToggleOffline}
        dailyStreak={dailyStreakCount}
      />

      {/* 3. Main Content Area */}
      <main className="flex-1 w-full max-w-[100vw] overflow-x-hidden">
        {currentView === "home" && (
          <GameSetup
            user={user}
            isOffline={isOffline}
            onToggleOffline={handleToggleOffline}
            onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
            onOpenDailyStreak={() => setIsDailyStreakOpen(true)}
            onOpenFlagWordle={() => setIsWordleOpen(true)}
            onOpenSprint60s={() => setIsSprint60sOpen(true)}
            onOpenHigherLower={() => setIsHigherLowerOpen(true)}
            onOpenShare={() => setIsShareOpen(true)}
            onOpenEmpiresGuide={() => setIsEmpiresGuideOpen(true)}
            onOpenSpinWheel={() => setIsSpinWheelOpen(true)}
            onOpenCoinShop={() => setIsCoinShopOpen(true)}
            onOpenVip={() => setIsVipModalOpen(true)}
            onOpenDonation={() => setIsDonationModalOpen(true)}
            onUserUpdate={(updated) => setUser(updated)}
            onStartGame={(settings) => handleStartGame(settings, settings.level || 1)}
            onOpenOnlineLobby={(settings) => {
              setGameSettings(settings);
              setCurrentView("lobby");
            }}
          />
        )}

        {currentView === "lobby" && (
          <MatchmakingLobby
            user={user}
            settings={gameSettings}
            onBack={() => setCurrentView("home")}
            onMatchFound={handleMatchFound}
            onMatchFound2v2={handleMatchFound2v2}
          />
        )}

        {currentView === "game" && (
          <QuizArena
            user={user}
            settings={gameSettings}
            questions={activeQuestions}
            opponent={activeOpponent}
            teamMatchState={activeTeamMatchState}
            onFinishGame={handleFinishGame}
            onExit={() => setCurrentView("home")}
          />
        )}

        {currentView === "summary" && (
          <RoundSummary
            user={user}
            category={gameSettings.category}
            playerScore={
              finishedPlayerScore || {
                id: user.id,
                pseudo: user.pseudo,
                avatar: user.avatar,
                title: user.title,
                score: 0,
                combo: 0,
                highestCombo: 0,
                country: user.country,
              }
            }
            opponentScore={
              finishedOpponentScore ||
              activeOpponent || {
                id: "opponent_bot",
                pseudo: "Challenger Virtuel",
                avatar: "🤖",
                title: "Rival Mondial",
                score: 0,
                combo: 0,
                highestCombo: 0,
                country: "Monde 🌐",
              }
            }
            answersHistory={finishedAnswersHistory || []}
            teamMatchState={finishedTeamMatchState}
            currentLevel={currentLevel}
            onNextLevel={handleNextLevel}
            onPlayAgain={() => handleStartGame(gameSettings, currentLevel)}
            onGoHome={() => setCurrentView("home")}
            onUpdateUser={(updated) => setUser(updated)}
          />
        )}
      </main>

      {/* Atlas & Carte du Monde (198 Pays) */}
      <WorldMapModal
        isOpen={isWorldMapOpen}
        onClose={() => setIsWorldMapOpen(false)}
        onStartContinentQuiz={(continent) => {
          setIsWorldMapOpen(false);
          handleStartGame({
            mode: "solo_ai",
            category: "flags",
            questionCount: 10,
            timePerQuestion: 15,
            difficulty: "moyen",
            aiPersonality: "savante",
            level: 1,
            isOfflineMode: isOffline,
          }, 1);
        }}
      />

      {/* Daily Streak Retention Modal */}
      {isDailyStreakOpen && (
        <DailyStreakModal
          onClose={() => setIsDailyStreakOpen(false)}
          onRewardClaimed={(coins, stars, xp) => {
            setDailyStreakCount(getDailyStreak().currentStreak);
            setUser((prev) => {
              const updated = {
                ...prev,
                coins: (prev.coins ?? 0) + coins,
                stars: (prev.stars ?? 0) + stars,
                xp: (prev.xp ?? 0) + xp,
              };
              saveUser(updated);
              return updated;
            });
          }}
        />
      )}

      {/* Sprint 60 Secondes Modal */}
      {isSprint60sOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
          <div className="relative w-full max-w-2xl my-auto">
            <Sprint60SecondsGame
              onClose={() => setIsSprint60sOpen(false)}
              onReward={(coins, stars, xp) => {
                setUser((prev) => {
                  const updated = {
                    ...prev,
                    coins: (prev.coins ?? 0) + coins,
                    stars: (prev.stars ?? 0) + stars,
                    xp: (prev.xp ?? 0) + xp,
                  };
                  saveUser(updated);
                  return updated;
                });
              }}
            />
          </div>
        </div>
      )}

      {/* Higher or Lower (Plus Grand ou Plus Petit) Modal */}
      {isHigherLowerOpen && (
        <HigherLowerGame
          user={user}
          onClose={() => setIsHigherLowerOpen(false)}
          onUserUpdate={(updated) => setUser(updated)}
        />
      )}

      {/* Flag Wordle (Devine les Lettres) Modal */}
      {isWordleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
          <div className="relative w-full max-w-2xl my-auto">
            <FlagWordleGame
              onClose={() => setIsWordleOpen(false)}
              onReward={(coins, stars, xp) => {
                setUser((prev) => {
                  const updated = {
                    ...prev,
                    coins: (prev.coins ?? 0) + coins,
                    stars: (prev.stars ?? 0) + stars,
                    xp: (prev.xp ?? 0) + xp,
                  };
                  saveUser(updated);
                  return updated;
                });
              }}
            />
          </div>
        </div>
      )}

      {/* User & Game Modals */}
      {isProfileOpen && (
        <UserAccountModal
          user={user}
          onUpdateUser={(updated) => setUser(updated)}
          onClose={() => setIsProfileOpen(false)}
          onOpenAuth={() => setIsAuthOpen(true)}
          onOpenAdmin={() => setIsAdminOpen(true)}
        />
      )}

      {isAuthOpen && (
        <AuthModal
          currentUser={user}
          onClose={() => setIsAuthOpen(false)}
          onUserChange={(updated) => setUser(updated)}
        />
      )}

      {isAdminOpen && (
        <AdminPanelModal
          currentUser={user}
          onClose={() => setIsAdminOpen(false)}
        />
      )}

      {isLeaderboardOpen && (
        <LeaderboardModal
          user={user}
          onClose={() => setIsLeaderboardOpen(false)}
        />
      )}

      {isEmpiresGuideOpen && (
        <EmpiresGuideModal
          onClose={() => setIsEmpiresGuideOpen(false)}
        />
      )}

      {isShareOpen && (
        <ShareModal
          onClose={() => setIsShareOpen(false)}
        />
      )}

      {isSpinWheelOpen && (
        <SpinWheelModal
          user={user}
          onClose={() => setIsSpinWheelOpen(false)}
          onUserUpdate={(updated) => setUser(updated)}
        />
      )}

      {isCoinShopOpen && (
        <CoinShopModal
          user={user}
          onClose={() => setIsCoinShopOpen(false)}
          onUserUpdate={(updated) => setUser(updated)}
        />
      )}

      {isVipModalOpen && (
        <VIPSubscriptionModal
          user={user}
          onClose={() => setIsVipModalOpen(false)}
          onSuccess={(updated) => {
            setUser(updated);
            saveUser(updated);
          }}
        />
      )}

      {isDonationModalOpen && (
        <DonationModal
          isOpen={isDonationModalOpen}
          user={user}
          onClose={() => setIsDonationModalOpen(false)}
          onSuccess={(updated) => {
            setUser(updated);
            saveUser(updated);
          }}
          onUserUpdated={(updated) => {
            setUser(updated);
            saveUser(updated);
          }}
        />
      )}

      {/* 🚫 BANNED USER SCREEN OVERLAY */}
      {user.isBanned && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-slate-900 border-2 border-rose-500 rounded-3xl max-w-md w-full p-6 text-center space-y-5 shadow-2xl shadow-rose-950/60">
            <div className="w-20 h-20 rounded-3xl bg-rose-500/20 border-2 border-rose-500/50 flex items-center justify-center text-4xl mx-auto text-rose-500 animate-pulse">
              🚫
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-wide">
                COMPTE SUSPENDU
              </h2>
              <span className="inline-block mt-1 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-black uppercase border border-rose-500/40">
                Banni par l'administration SoykGames
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800">
              L'accès aux quiz, duels et fonctionnalités en ligne de votre compte (<strong>{user.email || user.pseudo}</strong>) a été suspendu par l'administrateur.
            </p>
            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={async () => {
                  sounds.playClick();
                  await signOutReal();
                  const guest = logoutUserSession();
                  setUser(guest);
                }}
                className="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider transition cursor-pointer shadow-lg shadow-rose-900/40"
              >
                Se Déconnecter / Utiliser un autre compte
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
