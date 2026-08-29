import React, { useState, useEffect, useRef } from "react";
import { GameSettings, UserAccount, Team2v2MatchState, TeamPlayerInfo } from "../types";
import { sounds } from "../utils/sound";
import {
  Users,
  Search,
  PlusCircle,
  ArrowLeft,
  Copy,
  Check,
  Shield,
  Globe,
  Sparkles,
  Wifi,
  Zap,
  Flame,
  UserCheck,
  RefreshCw,
  Crown,
  Play,
  UserPlus,
  Radio,
  LogOut,
} from "lucide-react";

interface MatchmakingLobbyProps {
  user: UserAccount;
  settings: GameSettings;
  onBack: () => void;
  onMatchFound: (opponent: { pseudo: string; avatar: string; title: string; country: string; isAi?: boolean }) => void;
  onMatchFound2v2?: (match2v2: Team2v2MatchState) => void;
}

interface RoomPlayer {
  id: string;
  pseudo: string;
  avatar: string;
  title?: string;
  country?: string;
  score: number;
  combo: number;
  ready: boolean;
  isHost?: boolean;
  team?: "blue" | "red";
}

interface LiveRoom {
  code: string;
  hostId: string;
  name: string;
  category: string;
  mode: "1v1" | "2v2";
  questionCount: number;
  timePerQuestion: number;
  status: "waiting" | "playing" | "finished";
  players: RoomPlayer[];
  createdAt: number;
}

const ALLIED_POOL = [
  { id: "ally_lea", pseudo: "Léa_Geo", avatar: "🧭", title: "Cartographe Royale", country: "France 🇫🇷" },
  { id: "ally_maxime", pseudo: "Maxime_Atlas", avatar: "🌍", title: "Seigneur Géo", country: "Canada 🇨🇦" },
  { id: "ally_kofi", pseudo: "Kofi_Explorer", avatar: "🏹", title: "Explorateur des Continents", country: "Ghana 🇬🇭" },
  { id: "ally_amina", pseudo: "Amina_Globe", avatar: "👑", title: "Maîtresse des Savoirs", country: "Sénégal 🇸🇳" },
  { id: "ally_sora", pseudo: "Sora_AI", avatar: "🦊", title: "Stratège Allié", country: "Soyk AI ⚡" },
];

const RIVAL_POOL = [
  { id: "rival_tarik", pseudo: "Tarik_Ibn", avatar: "🦁", title: "Chasseur d'Empires", country: "Maroc 🇲🇦" },
  { id: "rival_marco", pseudo: "Marco_Polo_99", avatar: "⛵", title: "Navigateur des Mers", country: "Italie 🇮🇹" },
  { id: "rival_darius", pseudo: "Darius_King", avatar: "🦅", title: "Grand Sage du Monde", country: "Canada 🇨🇦" },
  { id: "rival_alex", pseudo: "Alexandre_M", avatar: "⚔️", title: "Seigneur de la Géographie", country: "France 🇫🇷" },
  { id: "rival_chaka", pseudo: "Chaka_Zulu", avatar: "🛡️", title: "Conquérant des Terres", country: "Afrique du Sud 🇿🇦" },
  { id: "rival_yuki", pseudo: "Yuki_Tokyo", avatar: "🗼", title: "Spécialiste Asie", country: "Japon 🇯🇵" },
];

export const MatchmakingLobby: React.FC<MatchmakingLobbyProps> = ({
  user,
  settings,
  onBack,
  onMatchFound,
  onMatchFound2v2,
}) => {
  const [matchFormat, setMatchFormat] = useState<"1v1" | "2v2">(
    settings.mode === "team_2v2" ? "2v2" : "1v1"
  );
  const [tab, setTab] = useState<"quick" | "create" | "join">("quick");
  
  // Quick Search States
  const [isSearching, setIsSearching] = useState(false);
  const [searchTime, setSearchTime] = useState(0);
  const [slotTeammate, setSlotTeammate] = useState<any | null>(null);
  const [slotRival1, setSlotRival1] = useState<any | null>(null);
  const [slotRival2, setSlotRival2] = useState<any | null>(null);

  // Private Room States
  const [liveRoom, setLiveRoom] = useState<LiveRoom | null>(null);
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoadingRoom, setIsLoadingRoom] = useState(false);
  const [isStartingGame, setIsStartingGame] = useState(false);
  const [joinSuccessMsg, setJoinSuccessMsg] = useState("");

  const prevPlayerCountRef = useRef<number>(1);

  // Create room function
  const handleCreateRoom = async (format: "1v1" | "2v2" = matchFormat) => {
    setIsLoadingRoom(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/rooms/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hostId: user.id,
          pseudo: user.pseudo || "Joueur",
          avatar: user.avatar || "👑",
          title: user.title || "Capitaine du Salon",
          country: user.country || "France 🇫🇷",
          mode: format,
          questionCount: settings.questionCount,
          timePerQuestion: settings.timePerQuestion,
          category: settings.category,
        }),
      });
      const data = await res.json();
      if (data.success && data.room) {
        setLiveRoom(data.room);
        prevPlayerCountRef.current = data.room.players.length;
      }
    } catch (err: any) {
      console.error("Create room error:", err);
      // Fallback offline room state
      const prefix = format === "2v2" ? "SOYK-2V2-" : "SOYK-";
      const fallbackCode = prefix + Math.floor(1000 + Math.random() * 9000);
      setLiveRoom({
        code: fallbackCode,
        hostId: user.id,
        name: `Salon de ${user.pseudo}`,
        category: settings.category,
        mode: format,
        questionCount: settings.questionCount,
        timePerQuestion: settings.timePerQuestion,
        status: "waiting",
        createdAt: Date.now(),
        players: [
          {
            id: user.id,
            pseudo: user.pseudo,
            avatar: user.avatar,
            title: user.title,
            country: user.country,
            score: 0,
            combo: 0,
            ready: true,
            isHost: true,
            team: "blue",
          },
        ],
      });
    } finally {
      setIsLoadingRoom(false);
    }
  };

  // Switch to create tab & create room if none
  const openCreateTab = (format?: "1v1" | "2v2") => {
    sounds.playClick();
    const fmt = format || matchFormat;
    setTab("create");
    setIsSearching(false);
    if (!liveRoom || liveRoom.mode !== fmt) {
      handleCreateRoom(fmt);
    }
  };

  // Polling room status when inside a room
  useEffect(() => {
    if (!liveRoom || liveRoom.status === "playing" || isStartingGame) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/rooms/${liveRoom.code}`);
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.room) {
            const updatedRoom: LiveRoom = data.room;
            
            // Check if new players joined
            if (updatedRoom.players.length > prevPlayerCountRef.current) {
              sounds.playVictory();
              setJoinSuccessMsg("🎉 Un nouveau joueur a rejoint le salon !");
              setTimeout(() => setJoinSuccessMsg(""), 3500);
            }
            prevPlayerCountRef.current = updatedRoom.players.length;
            setLiveRoom(updatedRoom);

            // If game was started by the host and we are a guest, transition to game!
            if (updatedRoom.status === "playing") {
              setIsStartingGame(true);
              sounds.playVictory();
              setTimeout(() => {
                launchGameFromRoom(updatedRoom);
              }, 500);
            }
          }
        }
      } catch (e) {
        // Polling silent catch
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [liveRoom, isStartingGame]);

  // Launch Game with room players
  const launchGameFromRoom = (room: LiveRoom) => {
    sounds.playVictory();
    if (room.mode === "2v2" && onMatchFound2v2) {
      const userPlayer: TeamPlayerInfo = {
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
      };

      const otherPlayers = room.players.filter((p) => p.id !== user.id);
      
      const ally = otherPlayers[0] || ALLIED_POOL[0];
      const allyPlayer: TeamPlayerInfo = {
        id: ally.id || "ally_" + Date.now(),
        pseudo: ally.pseudo,
        avatar: ally.avatar,
        title: ally.title || "Allié du Salon",
        country: ally.country || "France 🇫🇷",
        score: 0,
        combo: 0,
        highestCombo: 0,
        team: "blue",
        isAi: false,
      };

      const opp1 = otherPlayers[1] || RIVAL_POOL[0];
      const opp1Player: TeamPlayerInfo = {
        id: opp1.id || "opp1_" + Date.now(),
        pseudo: opp1.pseudo,
        avatar: opp1.avatar,
        title: opp1.title || "Rival 1",
        country: opp1.country || "Monde 🌐",
        score: 0,
        combo: 0,
        highestCombo: 0,
        team: "red",
        isAi: false,
      };

      const opp2 = otherPlayers[2] || RIVAL_POOL[1];
      const opp2Player: TeamPlayerInfo = {
        id: opp2.id || "opp2_" + Date.now(),
        pseudo: opp2.pseudo,
        avatar: opp2.avatar,
        title: opp2.title || "Rival 2",
        country: opp2.country || "Monde 🌐",
        score: 0,
        combo: 0,
        highestCombo: 0,
        team: "red",
        isAi: false,
      };

      const match2v2: Team2v2MatchState = {
        teamBlue: {
          name: "Équipe Bleue 🔵",
          players: [userPlayer, allyPlayer],
          totalScore: 0,
        },
        teamRed: {
          name: "Équipe Rouge 🔴",
          players: [opp1Player, opp2Player],
          totalScore: 0,
        },
      };

      onMatchFound2v2(match2v2);
    } else {
      // 1v1 Mode
      const opponentPlayer = room.players.find((p) => p.id !== user.id) || RIVAL_POOL[0];
      onMatchFound({
        pseudo: opponentPlayer.pseudo,
        avatar: opponentPlayer.avatar,
        title: opponentPlayer.title || "Adversaire du Salon",
        country: opponentPlayer.country || "Monde 🌐",
      });
    }
  };

  // Host starts the game
  const handleHostStartGame = async () => {
    if (!liveRoom) return;
    sounds.playClick();
    setIsStartingGame(true);

    try {
      await fetch(`/api/rooms/${liveRoom.code}/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostId: user.id }),
      });
    } catch (e) {
      // Offline fallback
    }

    launchGameFromRoom(liveRoom);
  };

  // Host adds a test bot or invite candidate
  const handleAddBotToRoom = async () => {
    if (!liveRoom) return;
    sounds.playClick();
    try {
      const res = await fetch(`/api/rooms/${liveRoom.code}/add-bot`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success && data.room) {
        sounds.playVictory();
        setLiveRoom(data.room);
        prevPlayerCountRef.current = data.room.players.length;
        setJoinSuccessMsg(`🎉 ${data.addedPlayer?.pseudo || "Un joueur"} a rejoint le salon !`);
        setTimeout(() => setJoinSuccessMsg(""), 3500);
      }
    } catch (err) {
      // Fallback local addition
      const candidate = RIVAL_POOL[Math.floor(Math.random() * RIVAL_POOL.length)];
      const updatedPlayers: RoomPlayer[] = [
        ...liveRoom.players,
        {
          id: "bot_" + Date.now(),
          pseudo: candidate.pseudo,
          avatar: candidate.avatar,
          title: candidate.title,
          country: candidate.country,
          score: 0,
          combo: 0,
          ready: true,
          isHost: false,
          team: liveRoom.players.length === 1 && liveRoom.mode === "2v2" ? "blue" : "red",
        },
      ];
      setLiveRoom({ ...liveRoom, players: updatedPlayers });
      sounds.playVictory();
      setJoinSuccessMsg(`🎉 ${candidate.pseudo} a rejoint votre salon !`);
      setTimeout(() => setJoinSuccessMsg(""), 3500);
    }
  };

  // Join existing room with code
  const handleJoinWithCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = roomCodeInput.trim().toUpperCase();
    if (!cleanCode) {
      setErrorMsg("Veuillez entrer un code de salon valide (ex: SOYK-1234).");
      return;
    }

    sounds.playClick();
    setIsLoadingRoom(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/rooms/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: cleanCode,
          playerId: user.id,
          pseudo: user.pseudo,
          avatar: user.avatar,
          title: user.title,
          country: user.country,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Impossible de rejoindre ce salon.");
      }

      setLiveRoom(data.room);
      setTab("create"); // Show the live room view
      sounds.playVictory();
      setJoinSuccessMsg("✅ Vous avez rejoint le salon avec succès !");
      setTimeout(() => setJoinSuccessMsg(""), 3500);
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur de connexion au salon.");
    } finally {
      setIsLoadingRoom(false);
    }
  };

  // Copy room code to clipboard
  const copyCodeToClipboard = () => {
    if (!liveRoom) return;
    navigator.clipboard.writeText(liveRoom.code);
    setCopied(true);
    sounds.playClick();
    setTimeout(() => setCopied(false), 2000);
  };

  // Quick Matchmaking search timer
  useEffect(() => {
    let interval: any;
    if (isSearching) {
      interval = setInterval(() => {
        setSearchTime((prev) => prev + 1);
      }, 1000);

      if (matchFormat === "1v1") {
        const matchTimeout = setTimeout(() => {
          const opponent = RIVAL_POOL[Math.floor(Math.random() * RIVAL_POOL.length)];
          sounds.playVictory();
          setIsSearching(false);
          onMatchFound(opponent);
        }, 3000);

        return () => {
          clearInterval(interval);
          clearTimeout(matchTimeout);
        };
      } else {
        const t1 = setTimeout(() => {
          sounds.playClick();
          setSlotTeammate(ALLIED_POOL[0]);
        }, 1100);

        const t2 = setTimeout(() => {
          sounds.playClick();
          setSlotRival1(RIVAL_POOL[0]);
        }, 2100);

        const t3 = setTimeout(() => {
          const rival2 = RIVAL_POOL[1];
          setSlotRival2(rival2);
          sounds.playVictory();

          setTimeout(() => {
            setIsSearching(false);
            const userPlayer: TeamPlayerInfo = {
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
            };

            const allyPlayer: TeamPlayerInfo = {
              id: "ally_" + Date.now(),
              pseudo: ALLIED_POOL[0].pseudo,
              avatar: ALLIED_POOL[0].avatar,
              title: ALLIED_POOL[0].title,
              country: ALLIED_POOL[0].country,
              score: 0,
              combo: 0,
              highestCombo: 0,
              team: "blue",
              isAi: false,
            };

            const opp1Player: TeamPlayerInfo = {
              id: "opp1_" + Date.now(),
              pseudo: RIVAL_POOL[0].pseudo,
              avatar: RIVAL_POOL[0].avatar,
              title: RIVAL_POOL[0].title,
              country: RIVAL_POOL[0].country,
              score: 0,
              combo: 0,
              highestCombo: 0,
              team: "red",
              isAi: false,
            };

            const opp2Player: TeamPlayerInfo = {
              id: "opp2_" + Date.now(),
              pseudo: rival2.pseudo,
              avatar: rival2.avatar,
              title: rival2.title,
              country: rival2.country,
              score: 0,
              combo: 0,
              highestCombo: 0,
              team: "red",
              isAi: false,
            };

            const fullMatch2v2: Team2v2MatchState = {
              teamBlue: {
                name: "Équipe Bleue 🔵",
                players: [userPlayer, allyPlayer],
                totalScore: 0,
              },
              teamRed: {
                name: "Équipe Rouge 🔴",
                players: [opp1Player, opp2Player],
                totalScore: 0,
              },
            };

            if (onMatchFound2v2) {
              onMatchFound2v2(fullMatch2v2);
            } else {
              onMatchFound(opp1Player);
            }
          }, 800);
        }, 3200);

        return () => {
          clearInterval(interval);
          clearTimeout(t1);
          clearTimeout(t2);
          clearTimeout(t3);
        };
      }
    }
  }, [isSearching, matchFormat, onMatchFound, onMatchFound2v2, user]);

  const maxPlayersForRoom = liveRoom?.mode === "2v2" ? 4 : 2;
  const isHost = liveRoom ? liveRoom.hostId === user.id || liveRoom.players[0]?.id === user.id : true;
  const hasOtherPlayers = liveRoom ? liveRoom.players.length > 1 : false;

  return (
    <div className="w-full min-h-screen bg-game-blue-gradient text-slate-100 flex flex-col items-center pb-24 px-3 sm:px-6 pt-4 animate-fadeIn">
      <div className="w-full max-w-3xl mx-auto space-y-4 sm:space-y-5">
        
        {/* Top Back Navigation Bar */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              sounds.playClick();
              onBack();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#142858] hover:bg-[#1b3678] border-2 border-blue-400/50 text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer shadow-md active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 text-sky-200" />
            <span>Retour aux Niveaux</span>
          </button>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-black uppercase">
            <Wifi className="w-3.5 h-3.5 animate-pulse" />
            <span>Serveurs SoykGames En Ligne</span>
          </div>
        </div>

        {/* Main Lobby Blue Bar Container */}
        <div className="game-blue-bar rounded-3xl p-5 sm:p-7 relative overflow-hidden space-y-5 shadow-2xl">
          
          {/* Header & Mode Switcher (1v1 vs 2v2) */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-blue-400/30 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl game-btn-3d-yellow flex items-center justify-center text-2xl shadow-md shrink-0">
                👥
              </div>
              <div>
                <h1 className="text-lg sm:text-2xl font-black text-white font-heading uppercase tracking-wide">
                  Salons Multijoueurs
                </h1>
                <p className="text-xs text-sky-200">
                  {settings.questionCount} Questions • {settings.timePerQuestion}s par question • Mode Rapide
                </p>
              </div>
            </div>

            {/* 1v1 vs 2v2 3D Switcher */}
            <div className="flex items-center gap-1.5 p-1 bg-[#09173c] rounded-2xl border border-blue-400/40 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setMatchFormat("1v1");
                  setIsSearching(false);
                  if (tab === "create") {
                    handleCreateRoom("1v1");
                  }
                }}
                className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  matchFormat === "1v1"
                    ? "game-btn-3d-yellow text-slate-950 scale-[1.02]"
                    : "text-sky-200 hover:text-white"
                }`}
              >
                <span>⚔️ Duel 1v1</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setMatchFormat("2v2");
                  setIsSearching(false);
                  if (tab === "create") {
                    handleCreateRoom("2v2");
                  }
                }}
                className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  matchFormat === "2v2"
                    ? "game-btn-3d-pink text-white scale-[1.02]"
                    : "text-sky-200 hover:text-white"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>🛡️ Bataille 2v2</span>
              </button>
            </div>
          </div>

          {/* 3 Main Tabs */}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => {
                sounds.playClick();
                setTab("quick");
                setIsSearching(false);
              }}
              className={`py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md ${
                tab === "quick"
                  ? matchFormat === "2v2"
                    ? "game-btn-3d-pink text-white"
                    : "game-btn-3d-yellow text-slate-950"
                  : "bg-[#0b1c42] text-sky-200 border border-blue-400/30 hover:border-blue-400"
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span className="truncate">Recherche Rapide</span>
            </button>

            <button
              onClick={() => openCreateTab()}
              className={`py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md ${
                tab === "create"
                  ? matchFormat === "2v2"
                    ? "game-btn-3d-pink text-white"
                    : "game-btn-3d-yellow text-slate-950"
                  : "bg-[#0b1c42] text-sky-200 border border-blue-400/30 hover:border-blue-400"
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span className="truncate">
                {liveRoom ? "Mon Salon Direct 👑" : "Créer un Salon"}
              </span>
            </button>

            <button
              onClick={() => {
                sounds.playClick();
                setTab("join");
                setIsSearching(false);
                setErrorMsg("");
              }}
              className={`py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md ${
                tab === "join"
                  ? matchFormat === "2v2"
                    ? "game-btn-3d-pink text-white"
                    : "game-btn-3d-yellow text-slate-950"
                  : "bg-[#0b1c42] text-sky-200 border border-blue-400/30 hover:border-blue-400"
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="truncate">Rejoindre Code</span>
            </button>
          </div>

          {/* Toast Notification when a player joins */}
          {joinSuccessMsg && (
            <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-600/90 to-teal-600/90 border-2 border-emerald-300 text-white font-black text-xs text-center shadow-xl animate-bounce">
              {joinSuccessMsg}
            </div>
          )}

          {/* TAB 1: QUICK MATCHMAKING */}
          {tab === "quick" && (
            <div className="pt-2 text-center space-y-5 max-w-xl mx-auto">
              {!isSearching ? (
                <div className="space-y-4">
                  <div
                    className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto text-3xl shadow-xl border-2 ${
                      matchFormat === "2v2"
                        ? "bg-pink-500/20 border-pink-400/60 text-pink-300"
                        : "bg-amber-500/20 border-amber-400/60 text-amber-300"
                    }`}
                  >
                    {matchFormat === "2v2" ? "🛡️" : "⚔️"}
                  </div>

                  <div>
                    <h3 className="font-black text-lg sm:text-xl text-white font-heading uppercase">
                      {matchFormat === "2v2"
                        ? "Matchmaking 2v2 : Bataille d'Équipes"
                        : "Recherche Automatique 1v1"}
                    </h3>
                    <p className="text-xs text-sky-200 mt-1 max-w-md mx-auto">
                      {matchFormat === "2v2"
                        ? "Trouvez un coéquipier pour former l'Équipe Bleue et affrontez le duo de l'Équipe Rouge !"
                        : `Trouvez un adversaire mondial de votre rang (${user.title}) en quelques secondes.`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setIsSearching(true);
                      setSearchTime(0);
                    }}
                    className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-wider transition cursor-pointer shadow-xl hover:scale-105 active:scale-95 ${
                      matchFormat === "2v2"
                        ? "game-btn-3d-pink text-white"
                        : "game-btn-3d-yellow text-slate-950"
                    }`}
                  >
                    {matchFormat === "2v2"
                      ? "Lancer la Recherche 2v2 (4 Joueurs) ⚡"
                      : "Lancer le Duel 1v1 ⚔️"}
                  </button>
                </div>
              ) : matchFormat === "1v1" ? (
                /* 1v1 Searching Radar Animation */
                <div className="space-y-5 py-4 animate-fadeIn">
                  <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-amber-400/40 animate-ping" />
                    <div className="absolute inset-2 rounded-full border-2 border-blue-400/60 animate-pulse" />
                    <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center text-3xl shadow-2xl border-2 border-white/40">
                      {user.avatar}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-black text-lg text-white animate-pulse font-heading uppercase">
                      Recherche d'un adversaire 1v1...
                    </h3>
                    <p className="text-xs text-sky-200 mt-1">
                      Temps de recherche : <strong className="text-amber-300">{searchTime}s</strong> • Serveurs Mondiaux
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsSearching(false)}
                    className="px-6 py-2.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 hover:text-white transition cursor-pointer"
                  >
                    Annuler la recherche
                  </button>
                </div>
              ) : (
                /* 2v2 4-Slots Live Radar Animation */
                <div className="space-y-4 py-2 animate-fadeIn">
                  <div className="flex items-center justify-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-pink-400 animate-ping" />
                    <h3 className="font-black text-base sm:text-lg text-white font-heading uppercase">
                      Connexion des 4 Joueurs en cours...
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                    {/* TEAM BLEUE */}
                    <div className="p-3.5 rounded-3xl game-blue-bar space-y-2.5">
                      <div className="flex items-center justify-between border-b border-blue-400/30 pb-2">
                        <span className="font-black text-xs text-sky-200 uppercase tracking-wider flex items-center gap-1.5">
                          <Shield className="w-4 h-4 text-sky-400" />
                          <span>Équipe Bleue (Votre Duo)</span>
                        </span>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/40">
                          2 / 2 Joueurs
                        </span>
                      </div>

                      <div className="p-2 rounded-2xl bg-slate-950/70 border border-blue-400/40 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{user.avatar}</span>
                          <div>
                            <div className="flex items-center gap-1">
                              <span className="font-black text-xs text-white">{user.pseudo}</span>
                              <span className="text-[9px] font-black px-1.5 rounded bg-blue-500 text-slate-950">
                                VOUS
                              </span>
                            </div>
                            <span className="text-[10px] text-sky-300">{user.country}</span>
                          </div>
                        </div>
                        <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Prêt
                        </span>
                      </div>

                      <div className="p-2 rounded-2xl bg-slate-950/70 border border-blue-400/30 flex items-center justify-between">
                        {slotTeammate ? (
                          <div className="flex items-center gap-2 animate-fadeIn">
                            <span className="text-2xl">{slotTeammate.avatar}</span>
                            <div>
                              <span className="font-black text-xs text-sky-200">{slotTeammate.pseudo}</span>
                              <span className="text-[10px] text-sky-300 block">{slotTeammate.country}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-sky-300/80 text-xs italic">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-400" />
                            <span>Recherche de votre allié...</span>
                          </div>
                        )}
                        {slotTeammate && (
                          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Prêt
                          </span>
                        )}
                      </div>
                    </div>

                    {/* TEAM ROUGE */}
                    <div className="p-3.5 rounded-3xl bg-gradient-to-b from-[#3a152e] via-[#240d1e] to-[#140611] border-2 border-rose-400/50 shadow-xl space-y-2.5">
                      <div className="flex items-center justify-between border-b border-rose-400/30 pb-2">
                        <span className="font-black text-xs text-rose-200 uppercase tracking-wider flex items-center gap-1.5">
                          <Flame className="w-4 h-4 text-rose-400" />
                          <span>Équipe Rouge (Duo Rival)</span>
                        </span>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/40">
                          {slotRival2 ? "2 / 2" : slotRival1 ? "1 / 2" : "0 / 2"}
                        </span>
                      </div>

                      <div className="p-2 rounded-2xl bg-slate-950/70 border border-rose-400/30 flex items-center justify-between">
                        {slotRival1 ? (
                          <div className="flex items-center gap-2 animate-fadeIn">
                            <span className="text-2xl">{slotRival1.avatar}</span>
                            <div>
                              <span className="font-black text-xs text-rose-200">{slotRival1.pseudo}</span>
                              <span className="text-[10px] text-rose-300 block">{slotRival1.country}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-rose-300/80 text-xs italic">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-rose-400" />
                            <span>Recherche du rival 1...</span>
                          </div>
                        )}
                        {slotRival1 && (
                          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Prêt
                          </span>
                        )}
                      </div>

                      <div className="p-2 rounded-2xl bg-slate-950/70 border border-rose-400/30 flex items-center justify-between">
                        {slotRival2 ? (
                          <div className="flex items-center gap-2 animate-fadeIn">
                            <span className="text-2xl">{slotRival2.avatar}</span>
                            <div>
                              <span className="font-black text-xs text-rose-200">{slotRival2.pseudo}</span>
                              <span className="text-[10px] text-rose-300 block">{slotRival2.country}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-rose-300/80 text-xs italic">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-rose-400" />
                            <span>Recherche du rival 2...</span>
                          </div>
                        )}
                        {slotRival2 && (
                          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Prêt
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setIsSearching(false)}
                      className="px-6 py-2.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 hover:text-white transition cursor-pointer"
                    >
                      Annuler la recherche
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: LIVE PRIVATE ROOM (HOST OR GUEST) */}
          {tab === "create" && (
            <div className="pt-2 max-w-xl mx-auto space-y-5 text-center animate-fadeIn">
              {isLoadingRoom ? (
                <div className="py-12 space-y-3">
                  <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
                  <p className="text-xs text-sky-200 font-bold">Création de votre salon sécurisé...</p>
                </div>
              ) : liveRoom ? (
                <div className="space-y-4">
                  {/* Room Code Card */}
                  <div className="p-4 sm:p-5 rounded-3xl bg-[#09173c] border-2 border-amber-400/60 space-y-3 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase font-black tracking-wider text-amber-300 flex items-center gap-1.5">
                        <Crown className="w-4 h-4 text-amber-400" />
                        <span>Code de votre salon ({liveRoom.mode === "2v2" ? "2v2 en Équipe" : "Duel 1v1"})</span>
                      </span>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 flex items-center gap-1">
                        <Radio className="w-3 h-3 animate-ping" />
                        <span>En Ligne</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-center gap-2 sm:gap-3">
                      <div className="text-2xl sm:text-3xl font-black tracking-widest text-amber-300 bg-[#06102a] px-5 sm:px-8 py-3 rounded-2xl border-2 border-amber-400 font-mono shadow-inner select-all">
                        {liveRoom.code}
                      </div>
                      <button
                        type="button"
                        onClick={copyCodeToClipboard}
                        className="p-3.5 rounded-2xl game-btn-3d-yellow text-slate-950 transition cursor-pointer hover:scale-105 active:scale-95 shadow-md shrink-0 flex items-center gap-1 font-black text-xs"
                        title="Copier le code"
                      >
                        {copied ? (
                          <>
                            <Check className="w-5 h-5 text-emerald-950" />
                            <span className="hidden sm:inline">Copié !</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-5 h-5" />
                            <span className="hidden sm:inline">Copier</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-sky-200">
                      Transmettez ce code à un ami pour qu'il rejoigne directement votre salon depuis l'onglet <strong>« Rejoindre Code »</strong>.
                    </p>
                  </div>

                  {/* Real-time Players List (Who is in the room) */}
                  <div className="space-y-2 text-left">
                    <div className="flex items-center justify-between px-1">
                      <h4 className="text-xs font-black uppercase tracking-wider text-sky-200 flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-amber-400" />
                        <span>Joueurs dans le Salon ({liveRoom.players.length} / {maxPlayersForRoom})</span>
                      </h4>
                      <span className="text-[11px] font-bold text-amber-300">
                        {hasOtherPlayers ? "Prêt à être lancé !" : "En attente d'adversaire..."}
                      </span>
                    </div>

                    {/* Slots Display */}
                    <div className="grid grid-cols-1 gap-2.5">
                      {/* Render Present Players */}
                      {liveRoom.players.map((p, idx) => {
                        const isThisUser = p.id === user.id;
                        const isHostPlayer = p.isHost || idx === 0;
                        return (
                          <div
                            key={p.id || idx}
                            className={`p-3 rounded-2xl border-2 flex items-center justify-between transition ${
                              isThisUser
                                ? "bg-gradient-to-r from-blue-900/80 to-[#0b1c42] border-amber-400/80 shadow-md"
                                : "bg-gradient-to-r from-emerald-950/70 to-slate-900 border-emerald-400/60 shadow-md animate-scaleUp"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-slate-950 flex items-center justify-center text-2xl border border-white/20 shadow">
                                {p.avatar || "🧭"}
                              </div>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-black text-sm text-white">{p.pseudo}</span>
                                  {isHostPlayer && (
                                    <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 flex items-center gap-0.5">
                                      👑 HÔTE
                                    </span>
                                  )}
                                  {isThisUser && !isHostPlayer && (
                                    <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-blue-500 text-white">
                                      VOUS
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-sky-200 flex items-center gap-1.5">
                                  <span>{p.country || "Monde 🌐"}</span>
                                  <span>•</span>
                                  <span className="text-slate-300">{p.title || "Joueur"}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-black text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-xl border border-emerald-500/40 flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" /> Prêt
                              </span>
                            </div>
                          </div>
                        );
                      })}

                      {/* Render Empty Slots waiting for players */}
                      {Array.from({ length: maxPlayersForRoom - liveRoom.players.length }).map((_, i) => (
                        <div
                          key={"empty_" + i}
                          className="p-3 rounded-2xl bg-[#06102a]/60 border-2 border-dashed border-blue-400/30 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left"
                        >
                          <div className="flex items-center gap-2.5 text-sky-300/70">
                            <div className="w-9 h-9 rounded-xl bg-slate-900/80 border border-slate-700 flex items-center justify-center text-base">
                              ⏳
                            </div>
                            <div>
                              <div className="text-xs font-bold text-sky-200">
                                Emplacement Joueur {liveRoom.players.length + i + 1}
                              </div>
                              <div className="text-[10px] text-sky-300/60 italic flex items-center gap-1">
                                <RefreshCw className="w-3 h-3 animate-spin text-sky-400" />
                                <span>En attente de connexion...</span>
                              </div>
                            </div>
                          </div>

                          {/* Quick Invite Bot / Friend button */}
                          {isHost && (
                            <button
                              type="button"
                              onClick={handleAddBotToRoom}
                              className="px-3 py-1.5 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/40 text-[11px] font-black text-sky-200 hover:text-white transition cursor-pointer flex items-center gap-1.5 shrink-0"
                            >
                              <UserPlus className="w-3.5 h-3.5 text-amber-300" />
                              <span>Inviter Joueur IA / Test</span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions Bar: Start Game or Wait */}
                  <div className="pt-2 space-y-2.5">
                    {isHost ? (
                      <button
                        type="button"
                        onClick={handleHostStartGame}
                        disabled={isStartingGame}
                        className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-wider transition cursor-pointer shadow-2xl flex items-center justify-center gap-2 ${
                          hasOtherPlayers
                            ? "game-btn-3d-green text-white scale-[1.02] ring-4 ring-emerald-400/40 animate-pulse"
                            : "game-btn-3d-yellow text-slate-950 hover:scale-105"
                        }`}
                      >
                        {isStartingGame ? (
                          <>
                            <RefreshCw className="w-5 h-5 animate-spin" />
                            <span>Lancement de la partie en cours...</span>
                          </>
                        ) : hasOtherPlayers ? (
                          <>
                            <Play className="w-5 h-5 fill-white" />
                            <span>Lancer la Partie Maintenant ⚡ ({liveRoom.players.length}/{maxPlayersForRoom} Prêts)</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-5 h-5 fill-slate-950" />
                            <span>Lancer la Partie Directement ⚡ (ou attendre un ami)</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="p-4 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-center space-y-1">
                        <div className="flex items-center justify-center gap-2 text-amber-300 font-black text-xs uppercase">
                          <Radio className="w-4 h-4 animate-ping text-amber-400" />
                          <span>En attente que l'Hôte 👑 lance la partie</span>
                        </div>
                        <p className="text-[11px] text-sky-200">
                          Dès que l'hôte cliquera sur <strong>« Lancer la Partie »</strong>, vous entrerez automatiquement dans l'arène !
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs text-slate-400 px-1 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          handleCreateRoom();
                        }}
                        className="hover:text-sky-200 transition flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Régénérer un nouveau code</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          setLiveRoom(null);
                          setTab("quick");
                        }}
                        className="text-rose-400 hover:text-rose-300 transition flex items-center gap-1 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Quitter le salon</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* TAB 3: JOIN WITH CODE */}
          {tab === "join" && (
            <form onSubmit={handleJoinWithCode} className="pt-2 max-w-md mx-auto space-y-4 text-center">
              <div className="space-y-2">
                <label className="block text-xs font-black uppercase tracking-wider text-sky-200 text-center">
                  Entrez le Code du Salon (ex: SOYK-4821 ou SOYK-2V2-9412) :
                </label>
                <input
                  type="text"
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  placeholder="SOYK-XXXX"
                  className="w-full text-center text-2xl font-mono uppercase font-black tracking-widest bg-[#06102a] border-2 border-blue-400/60 focus:border-amber-400 rounded-2xl px-4 py-3.5 text-white transition shadow-inner"
                  required
                />
                {errorMsg && (
                  <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold text-center">
                    ⚠️ {errorMsg}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoadingRoom}
                className="w-full py-4 rounded-2xl game-btn-3d-cyan text-white font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-pointer shadow-xl hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
              >
                {isLoadingRoom ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Connexion au salon...</span>
                  </>
                ) : (
                  <>
                    <Globe className="w-4 h-4" />
                    <span>Rejoindre le Salon en Direct 🌐</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
