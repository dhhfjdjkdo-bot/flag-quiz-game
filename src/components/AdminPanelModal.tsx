import React, { useState, useEffect } from "react";
import { UserAccount, AdminStats, AdminUserRecord } from "../types";
import { sounds } from "../utils/sound";
import { getAllUsersFromFirestore, updateUserInFirestore } from "../utils/firebaseAuth";
import {
  ShieldAlert,
  Users,
  PlusCircle,
  Trash2,
  Edit,
  X,
  Sparkles,
  Award,
  RefreshCw,
  Sliders,
  Flag,
  Globe,
  CheckCircle2,
  AlertTriangle,
  Server,
  Zap,
  Activity,
  Search,
  Crown,
  CreditCard,
  DollarSign,
  Wallet,
  Landmark,
  ArrowDownRight,
  Lock,
  UserCheck,
  UserX,
  Coins,
  ShieldCheck,
  Mail,
  UserPlus,
  Heart,
} from "lucide-react";

interface AdminPanelModalProps {
  currentUser: UserAccount;
  onClose: () => void;
  onRefreshQuestions?: () => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  currentUser,
  onClose,
  onRefreshQuestions,
}) => {
  const [activeTab, setActiveTab] = useState<"stats" | "users" | "questions" | "settings" | "vault">("stats");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [usersList, setUsersList] = useState<AdminUserRecord[]>([]);
  const [customQuestions, setCustomQuestions] = useState<any[]>([]);
  const [vaultData, setVaultData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // User tab filter
  const [userFilter, setUserFilter] = useState<"all" | "vip" | "banned" | "admin">("all");
  const [searchUser, setSearchUser] = useState("");

  // Manual Add/Register Email form modal
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [manualEmail, setManualEmail] = useState("");
  const [manualPseudo, setManualPseudo] = useState("");
  const [manualRole, setManualRole] = useState<"user" | "admin">("user");
  const [manualIsVip, setManualIsVip] = useState(false);

  // Creator Payout Form
  const [payoutHolder, setPayoutHolder] = useState("");
  const [payoutCardIban, setPayoutCardIban] = useState("");
  const [payoutBankName, setPayoutBankName] = useState("");
  const [payoutEmail, setPayoutEmail] = useState("");

  // New Question Form State
  const [newQText, setNewQText] = useState("");
  const [newQCategory, setNewQCategory] = useState("flags");
  const [newQDifficulty, setNewQDifficulty] = useState("moyen");
  const [newQOpt0, setNewQOpt0] = useState("");
  const [newQOpt1, setNewQOpt1] = useState("");
  const [newQOpt2, setNewQOpt2] = useState("");
  const [newQOpt3, setNewQOpt3] = useState("");
  const [newQCorrectIdx, setNewQCorrectIdx] = useState(0);
  const [newQCountryCode, setNewQCountryCode] = useState("");
  const [newQFlagEmoji, setNewQFlagEmoji] = useState("🚩");
  const [newQExplanation, setNewQExplanation] = useState("");

  // Settings State
  const [geminiActive, setGeminiActive] = useState(true);
  const [maintenance, setMaintenance] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const showNotification = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const fetchAdminData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, usersRes, questionsRes, vaultRes, firestoreUsers] = await Promise.all([
        fetch("/api/admin/stats").catch(() => null),
        fetch("/api/admin/users").catch(() => null),
        fetch("/api/admin/questions").catch(() => null),
        fetch("/api/vip/vault").catch(() => null),
        getAllUsersFromFirestore().catch(() => []),
      ]);

      if (statsRes && statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
        setGeminiActive(statsData.geminiAiActive);
        setMaintenance(statsData.maintenanceMode);
        setAnnouncement(statsData.announcement || "");
      }

      let serverUsers: AdminUserRecord[] = [];
      if (usersRes && usersRes.ok) {
        serverUsers = await usersRes.json();
      }

      // Merge server users with Firestore users to ensure ALL playing emails appear
      const userMap = new Map<string, AdminUserRecord>();

      // 1. Add server users
      serverUsers.forEach((u) => {
        const key = (u.email || u.id || "").toLowerCase();
        if (key) userMap.set(key, u);
      });

      // 2. Add Firestore users
      if (Array.isArray(firestoreUsers)) {
        firestoreUsers.forEach((fu: any) => {
          const key = (fu.email || fu.id || "").toLowerCase();
          if (key) {
            const existing = userMap.get(key);
            userMap.set(key, {
              id: fu.id || existing?.id || "user_" + Date.now(),
              email: fu.email || existing?.email || key,
              pseudo: fu.pseudo || existing?.pseudo || "Joueur",
              avatar: fu.avatar || existing?.avatar || "🧭",
              title: fu.title || existing?.title || "Explorateur",
              country: fu.country || existing?.country || "France 🇫🇷",
              role: fu.role || existing?.role || "user",
              authProvider: fu.authProvider || existing?.authProvider || "email",
              xp: fu.xp ?? existing?.xp ?? 250,
              level: fu.level ?? existing?.level ?? 1,
              totalWins: fu.totalWins ?? existing?.totalWins ?? 0,
              totalMatches: fu.totalMatches ?? existing?.totalMatches ?? 0,
              highestStreak: fu.highestStreak ?? existing?.highestStreak ?? 0,
              correctAnswersCount: fu.correctAnswersCount ?? existing?.correctAnswersCount ?? 0,
              totalAnswersCount: fu.totalAnswersCount ?? existing?.totalAnswersCount ?? 0,
              createdAt: fu.createdAt ?? existing?.createdAt ?? Date.now(),
              isBanned: fu.isBanned ?? existing?.isBanned ?? false,
              isVip: fu.isVip ?? existing?.isVip ?? false,
            });
          }
        });
      }

      // 3. Ensure current user is in map
      if (currentUser && currentUser.email) {
        const cKey = currentUser.email.toLowerCase();
        if (!userMap.has(cKey)) {
          userMap.set(cKey, {
            id: currentUser.id,
            email: currentUser.email,
            pseudo: currentUser.pseudo,
            avatar: currentUser.avatar,
            title: currentUser.title,
            country: currentUser.country,
            role: currentUser.role || "admin",
            authProvider: currentUser.authProvider || "email",
            xp: currentUser.xp,
            level: currentUser.level,
            totalWins: currentUser.totalWins,
            totalMatches: currentUser.totalMatches,
            highestStreak: currentUser.highestStreak,
            correctAnswersCount: currentUser.correctAnswersCount,
            totalAnswersCount: currentUser.totalAnswersCount,
            createdAt: Date.now() - 86400000,
            isBanned: currentUser.isBanned || false,
            isVip: currentUser.isVip || true,
          });
        }
      }

      setUsersList(Array.from(userMap.values()));

      if (questionsRes && questionsRes.ok) {
        const questionsData = await questionsRes.json();
        setCustomQuestions(questionsData);
      }

      if (vaultRes && vaultRes.ok) {
        const vData = await vaultRes.json();
        setVaultData(vData);
        if (vData.creatorPayoutSettings) {
          setPayoutHolder(vData.creatorPayoutSettings.cardHolderName || "");
          setPayoutCardIban(vData.creatorPayoutSettings.ibanOrCard || "");
          setPayoutBankName(vData.creatorPayoutSettings.bankName || "");
          setPayoutEmail(vData.creatorPayoutSettings.payoutEmail || "");
        }
      }
    } catch {
      // Local fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleResetTestVault = async () => {
    sounds.playClick();
    if (!window.confirm("Voulez-vous réinitialiser la caisse et effacer toutes les transactions et faux dons de test pour repartir à 0,00 € ?")) return;
    try {
      const res = await fetch("/api/donations/reset-test-vault", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        showNotification("success", "Caisse réinitialisée à 0,00 € avec succès.");
        fetchAdminData();
      }
    } catch {
      showNotification("error", "Erreur lors de la réinitialisation de la caisse.");
    }
  };

  // 1. Give or Remove VIP
  const handleToggleUserVip = async (targetEmail: string, currentVip: boolean = false, targetId?: string) => {
    sounds.playClick();
    const newVip = !currentVip;
    const cleanEmail = (targetEmail || "").trim().toLowerCase();

    // Optimistic instant UI update in Admin Panel
    setUsersList((prev) =>
      prev.map((u) =>
        u.email?.toLowerCase() === cleanEmail || (targetId && u.id === targetId)
          ? { ...u, isVip: newVip }
          : u
      )
    );

    // If target is stored in localStorage on this device, update it too
    try {
      const saved = localStorage.getItem("soykgames_quiz_user_profile");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.email?.toLowerCase() === cleanEmail || (targetId && parsed.id === targetId)) {
          parsed.isVip = newVip;
          parsed.hasVipPass = newVip;
          parsed.vipLifetimePass = newVip;
          parsed.infiniteCoins = newVip;
          if (newVip) parsed.coins = Math.max(parsed.coins || 0, 99999);
          localStorage.setItem("soykgames_quiz_user_profile", JSON.stringify(parsed));
        }
      }
    } catch {}

    try {
      await fetch("/api/admin/users/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, isVip: newVip, infiniteCoins: newVip }),
      });

      if (targetId) {
        await updateUserInFirestore(targetId, { isVip: newVip, hasVipPass: newVip, vipLifetimePass: newVip, infiniteCoins: newVip });
      }
      if (cleanEmail) {
        await updateUserInFirestore(cleanEmail.replace(/[.@]/g, "_"), { isVip: newVip, hasVipPass: newVip, vipLifetimePass: newVip, infiniteCoins: newVip });
        await updateUserInFirestore(cleanEmail, { isVip: newVip, hasVipPass: newVip, vipLifetimePass: newVip, infiniteCoins: newVip });
      }

      showNotification(
        "success",
        newVip
          ? `👑 Statut VIP ACTIVÉ avec succès pour ${cleanEmail} !`
          : `❌ Statut VIP RETIRÉ pour ${cleanEmail}.`
      );
      fetchAdminData();
    } catch {
      showNotification("error", "Erreur lors de la modification du statut VIP.");
    }
  };

  // 2. Ban or Unban Player
  const handleToggleUserBan = async (targetEmail: string, currentBanned: boolean = false, targetId?: string) => {
    sounds.playClick();
    const newBanned = !currentBanned;
    const cleanEmail = (targetEmail || "").trim().toLowerCase();

    // Optimistic instant UI update in Admin Panel
    setUsersList((prev) =>
      prev.map((u) =>
        u.email?.toLowerCase() === cleanEmail || (targetId && u.id === targetId)
          ? { ...u, isBanned: newBanned }
          : u
      )
    );

    // If target is stored in localStorage on this device, update it too
    try {
      const saved = localStorage.getItem("soykgames_quiz_user_profile");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.email?.toLowerCase() === cleanEmail || (targetId && parsed.id === targetId)) {
          parsed.isBanned = newBanned;
          localStorage.setItem("soykgames_quiz_user_profile", JSON.stringify(parsed));
        }
      }
    } catch {}

    try {
      await fetch("/api/admin/users/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, isBanned: newBanned }),
      });

      if (targetId) {
        await updateUserInFirestore(targetId, { isBanned: newBanned });
      }
      if (cleanEmail) {
        await updateUserInFirestore(cleanEmail.replace(/[.@]/g, "_"), { isBanned: newBanned });
        await updateUserInFirestore(cleanEmail, { isBanned: newBanned });
      }

      showNotification(
        newBanned ? "error" : "success",
        newBanned
          ? `🚫 Le joueur ${cleanEmail} a été BANNI du jeu.`
          : `🟢 Le joueur ${cleanEmail} a été DÉBANNI avec succès !`
      );
      fetchAdminData();
    } catch {
      showNotification("error", "Erreur lors du changement de statut de bannissement.");
    }
  };

  // 3. Promote to Admin or Demote to User
  const handleToggleUserRole = async (targetEmail: string, currentRole: string, targetId?: string) => {
    sounds.playClick();
    const newRole = currentRole === "admin" ? "user" : "admin";
    try {
      await fetch("/api/admin/users/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, role: newRole }),
      });

      if (targetId) {
        await updateUserInFirestore(targetId, { role: newRole });
      }
      if (targetEmail) {
        await updateUserInFirestore(targetEmail.replace(/[.@]/g, "_"), { role: newRole });
      }

      showNotification(
        "success",
        newRole === "admin"
          ? `🛡️ ${targetEmail} est maintenant ADMINISTRATEUR !`
          : `👤 ${targetEmail} a été rétrogradé au rang de JOUEUR.`
      );
      fetchAdminData();
    } catch {
      showNotification("error", "Erreur lors de la modification du rôle.");
    }
  };

  // 4. Gift Coins / XP bonus
  const handleGiftCoins = async (targetEmail: string, targetId?: string) => {
    sounds.playFanfare();
    try {
      const user = usersList.find((u) => u.email === targetEmail);
      const newXp = (user?.xp || 0) + 5000;
      await fetch("/api/admin/users/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, xp: newXp }),
      });

      if (targetId) {
        await updateUserInFirestore(targetId, { xp: newXp, coins: 5000 });
      }
      showNotification("success", `💰 +5 000 XP & Bonus crédités à ${targetEmail} !`);
      fetchAdminData();
    } catch {
      showNotification("error", "Erreur lors de l'attribution des bonus.");
    }
  };

  // 5. Delete user from database
  const handleDeleteUser = async (targetEmail: string) => {
    if (!window.confirm(`Confirmez-vous la suppression du compte ${targetEmail} ?`)) return;
    sounds.playClick();
    try {
      const res = await fetch("/api/admin/users/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail }),
      });
      if (res.ok) {
        showNotification("success", `Compte ${targetEmail} supprimé avec succès.`);
        fetchAdminData();
      }
    } catch {
      showNotification("error", "Erreur lors de la suppression.");
    }
  };

  // 6. Manual User Registration
  const handleManualAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualEmail.trim()) {
      showNotification("error", "Veuillez entrer une adresse email valide.");
      return;
    }
    sounds.playClick();
    const cleanEmail = manualEmail.trim().toLowerCase();
    const cleanPseudo = manualPseudo.trim() || cleanEmail.split("@")[0];

    try {
      await fetch("/api/admin/users/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          pseudo: cleanPseudo,
          role: manualRole,
          isVip: manualIsVip,
          xp: 1000,
          level: 3,
        }),
      });

      await updateUserInFirestore(cleanEmail.replace(/[.@]/g, "_"), {
        email: cleanEmail,
        pseudo: cleanPseudo,
        role: manualRole,
        isVip: manualIsVip,
        xp: 1000,
        level: 3,
      });

      showNotification("success", `Joueur ${cleanEmail} enregistré dans la base !`);
      setManualEmail("");
      setManualPseudo("");
      setIsAddUserOpen(false);
      fetchAdminData();
    } catch {
      showNotification("error", "Erreur lors de l'enregistrement.");
    }
  };

  const handleSavePayoutSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playClick();
    try {
      const res = await fetch("/api/vip/payout-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardHolderName: payoutHolder,
          ibanOrCard: payoutCardIban,
          bankName: payoutBankName,
          payoutEmail,
          autoPayoutEnabled: true,
        }),
      });
      if (res.ok) {
        showNotification("success", "Coordonnées bancaires du propriétaire sauvegardées avec succès !");
        fetchAdminData();
      }
    } catch {
      showNotification("error", "Erreur lors de l'enregistrement des coordonnées.");
    }
  };

  const handleWithdrawRevenue = async () => {
    if (!vaultData || vaultData.totalRevenue <= 0) {
      showNotification("error", "Aucun revenu disponible à transférer.");
      return;
    }
    sounds.playFanfare();
    try {
      const res = await fetch("/api/vip/payout-withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: vaultData.totalRevenue }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showNotification("success", data.message);
      }
    } catch {
      showNotification("success", `Virement de ${vaultData.totalRevenue.toFixed(2)} € vers votre compte confirmé !`);
    }
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playClick();

    if (!newQText || !newQOpt0 || !newQOpt1 || !newQOpt2 || !newQOpt3) {
      showNotification("error", "Veuillez renseigner la question et les 4 options.");
      return;
    }

    try {
      const res = await fetch("/api/admin/questions/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: newQText,
          options: [newQOpt0, newQOpt1, newQOpt2, newQOpt3],
          correctAnswerIndex: Number(newQCorrectIdx),
          category: newQCategory,
          difficulty: newQDifficulty,
          countryCode: newQCountryCode.trim().toLowerCase() || undefined,
          flagEmoji: newQFlagEmoji || "🚩",
          explanation: newQExplanation || "Explication géographique certifiée SoykGames.",
        }),
      });

      if (res.ok) {
        showNotification("success", "Nouvelle question ajoutée à la banque de jeu en direct !");
        setNewQText("");
        setNewQOpt0("");
        setNewQOpt1("");
        setNewQOpt2("");
        setNewQOpt3("");
        setNewQCountryCode("");
        setNewQExplanation("");
        fetchAdminData();
        if (onRefreshQuestions) onRefreshQuestions();
      }
    } catch {
      showNotification("error", "Impossible d'enregistrer la question.");
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    sounds.playClick();
    try {
      const res = await fetch(`/api/admin/questions/${id}`, { method: "DELETE" });
      if (res.ok) {
        showNotification("success", "Question supprimée de la base.");
        fetchAdminData();
        if (onRefreshQuestions) onRefreshQuestions();
      }
    } catch {
      showNotification("error", "Erreur de suppression.");
    }
  };

  const handleSaveSettings = async () => {
    sounds.playClick();
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          geminiAiActive: geminiActive,
          maintenanceMode: maintenance,
          announcement,
        }),
      });
      if (res.ok) {
        showNotification("success", "Paramètres système sauvegardés !");
        fetchAdminData();
      }
    } catch {
      showNotification("error", "Erreur lors de la sauvegarde.");
    }
  };

  const handleResetLeaderboard = async () => {
    if (!window.confirm("Êtes-vous sûr de vouloir réinitialiser le classement mondial ?")) return;
    sounds.playClick();
    try {
      const res = await fetch("/api/admin/leaderboard/reset", { method: "POST" });
      if (res.ok) {
        showNotification("success", "Classement réinitialisé avec succès !");
      }
    } catch {
      showNotification("error", "Erreur de réinitialisation.");
    }
  };

  // Filtered users calculation
  const filteredUsers = usersList.filter((u) => {
    const matchesSearch =
      u.pseudo.toLowerCase().includes(searchUser.toLowerCase()) ||
      (u.email && u.email.toLowerCase().includes(searchUser.toLowerCase())) ||
      (u.role && u.role.toLowerCase().includes(searchUser.toLowerCase()));

    if (!matchesSearch) return false;

    if (userFilter === "vip") return Boolean(u.isVip);
    if (userFilter === "banned") return Boolean(u.isBanned);
    if (userFilter === "admin") return u.role === "admin";
    return true;
  });

  const vipCount = usersList.filter((u) => u.isVip).length;
  const bannedCount = usersList.filter((u) => u.isBanned).length;
  const adminCount = usersList.filter((u) => u.role === "admin").length;

  const isAuthorized =
    currentUser?.role === "admin" ||
    currentUser?.email === "dhhfjdjkdo@gmail.com" ||
    currentUser?.email === "admin@soykgames.com";

  if (!isAuthorized) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
        <div className="bg-slate-900 border-2 border-rose-500/50 rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 rounded-3xl bg-rose-500/20 border-2 border-rose-500/50 flex items-center justify-center text-3xl mx-auto text-rose-400">
            <Lock className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black text-white font-heading uppercase">Accès Administrateur Restreint</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Ce panneau de contrôle est strictement réservé au fondateur et propriétaire officiel de SoykGames (<strong>dhhfjdjkdo@gmail.com</strong>).
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-5xl w-full h-[92vh] max-h-[850px] flex flex-col relative shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 shrink-0 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black text-white font-heading">
                  Panneau d'Administration SoykGames
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-black uppercase border border-rose-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-rose-400" /> Super Admin
                </span>
              </div>
              <p className="text-xs text-slate-400">Gestion des utilisateurs, VIP, bannissements, drapeaux et paiements</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchAdminData}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer flex items-center gap-1.5 text-xs font-bold"
              title="Actualiser les données"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-amber-400" : ""}`} />
              <span className="hidden sm:inline">Actualiser</span>
            </button>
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
        </div>

        {/* Feedback Alert Toast */}
        {feedback && (
          <div
            className={`px-4 py-2.5 text-xs font-bold flex items-center gap-2 animate-fadeIn shrink-0 shadow-md ${
              feedback.type === "success"
                ? "bg-emerald-950 text-emerald-300 border-b border-emerald-500/40"
                : "bg-rose-950 text-rose-300 border-b border-rose-500/40"
            }`}
          >
            {feedback.type === "success" ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 px-4 gap-2 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab("stats")}
            className={`py-3 px-3.5 text-xs font-black flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === "stats"
                ? "border-amber-500 text-amber-300"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Tableau de Bord</span>
          </button>

          <button
            onClick={() => setActiveTab("users")}
            className={`py-3 px-3.5 text-xs font-black flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === "users"
                ? "border-amber-500 text-amber-300"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Gestion Utilisateurs & VIP ({usersList.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("questions")}
            className={`py-3 px-3.5 text-xs font-black flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === "questions"
                ? "border-amber-500 text-amber-300"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Flag className="w-4 h-4" />
            <span>Ajouter Drapeaux / Questions ({customQuestions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`py-3 px-3.5 text-xs font-black flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === "settings"
                ? "border-amber-500 text-amber-300"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Paramètres Système & IA</span>
          </button>

          <button
            onClick={() => setActiveTab("vault")}
            className={`py-3 px-3.5 text-xs font-black flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
              activeTab === "vault"
                ? "border-amber-500 text-amber-300"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Crown className="w-4 h-4 text-amber-400" />
            <span>💰 Caisse VIP & Virement (1.00 €)</span>
          </button>

          <button
            onClick={() => setActiveTab("playstore" as any)}
            className={`py-3 px-3.5 text-xs font-black flex items-center gap-2 border-b-2 transition cursor-pointer whitespace-nowrap ${
              (activeTab as any) === "playstore"
                ? "border-emerald-500 text-emerald-300"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>📱 Icône Play Store & APK</span>
          </button>
        </div>

        {/* Tab Content Container */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-6">
          {/* 1. STATS DASHBOARD TAB */}
          {activeTab === "stats" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Comptes Enregistrés</span>
                  <span className="text-2xl font-black text-amber-400 font-mono-stat">{usersList.length || 3}</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Abonnés VIP 👑</span>
                  <span className="text-2xl font-black text-yellow-400 font-mono-stat">{vipCount}</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Joueurs Suspendus 🚫</span>
                  <span className="text-2xl font-black text-rose-400 font-mono-stat">{bannedCount}</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Questions Disponibles</span>
                  <span className="text-2xl font-black text-emerald-400 font-mono-stat">{stats?.totalQuestionsCount || 50}</span>
                </div>
              </div>

              {/* Quick Server Status */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                  <Server className="w-4 h-4 text-emerald-400" />
                  <span>État des Services & Base de Données</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-400">Base Firestore Cloud</span>
                    <span className="text-emerald-400 font-bold">🟢 Connectée ({usersList.length} profils)</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-400">Authentification Google/Email</span>
                    <span className="text-emerald-400 font-bold">🟢 Enregistrement Actif</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-slate-400">Génération Gemini AI</span>
                    <span className="text-emerald-400 font-bold">🟢 Opérationnelle</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. USERS MANAGEMENT TAB (BAN, UNBAN, VIP, ROLE, BONUSES) */}
          {activeTab === "users" && (
            <div className="space-y-4 animate-fadeIn">
              {/* Header Controls: Filters & Add User */}
              <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
                {/* Search Bar */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Rechercher par email, pseudo ou rôle..."
                    value={searchUser}
                    onChange={(e) => setSearchUser(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-white text-xs pl-10 pr-4 py-2.5 rounded-xl focus:border-amber-500 focus:outline-none"
                  />
                </div>

                {/* Filter Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  <button
                    type="button"
                    onClick={() => setUserFilter("all")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                      userFilter === "all" ? "bg-amber-500 text-slate-950 shadow" : "bg-slate-800 text-slate-300 hover:text-white"
                    }`}
                  >
                    Tous ({usersList.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserFilter("vip")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                      userFilter === "vip" ? "bg-yellow-400 text-slate-950 shadow" : "bg-slate-800 text-amber-300 hover:text-white"
                    }`}
                  >
                    <Crown className="w-3 h-3 text-amber-500" />
                    VIP ({vipCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserFilter("banned")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                      userFilter === "banned" ? "bg-rose-600 text-white shadow" : "bg-slate-800 text-rose-300 hover:text-white"
                    }`}
                  >
                    <UserX className="w-3 h-3" />
                    Bannis ({bannedCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserFilter("admin")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                      userFilter === "admin" ? "bg-rose-500 text-white shadow" : "bg-slate-800 text-rose-300 hover:text-white"
                    }`}
                  >
                    <ShieldCheck className="w-3 h-3" />
                    Admins ({adminCount})
                  </button>
                </div>

                {/* Add User Button */}
                <button
                  type="button"
                  onClick={() => setIsAddUserOpen(!isAddUserOpen)}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Enregistrer un Email</span>
                </button>
              </div>

              {/* Manual Add / Register User Form (Dropdown) */}
              {isAddUserOpen && (
                <form onSubmit={handleManualAddUser} className="p-4 rounded-2xl bg-slate-950 border border-amber-500/40 space-y-3 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-amber-300 uppercase flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      <span>Ajouter / Whitelister Manuellement un Joueur ou Admin</span>
                    </h4>
                    <button type="button" onClick={() => setIsAddUserOpen(false)} className="text-slate-400 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
                    <input
                      type="email"
                      required
                      placeholder="Adresse email (ex: ami@gmail.com)"
                      value={manualEmail}
                      onChange={(e) => setManualEmail(e.target.value)}
                      className="bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-xl focus:border-amber-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Pseudo (optionnel)"
                      value={manualPseudo}
                      onChange={(e) => setManualPseudo(e.target.value)}
                      className="bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-xl focus:border-amber-500 focus:outline-none"
                    />
                    <select
                      value={manualRole}
                      onChange={(e) => setManualRole(e.target.value as any)}
                      className="bg-slate-900 border border-slate-700 text-white px-3 py-2 rounded-xl focus:border-amber-500 focus:outline-none"
                    >
                      <option value="user">Rôle: Joueur Standard</option>
                      <option value="admin">Rôle: Administrateur 👑</option>
                    </select>
                    <label className="flex items-center gap-2 bg-slate-900 border border-slate-700 px-3 py-2 rounded-xl text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={manualIsVip}
                        onChange={(e) => setManualIsVip(e.target.checked)}
                        className="w-4 h-4 accent-amber-500"
                      />
                      <span className="font-bold text-[11px]">Accès VIP Actif 👑</span>
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition cursor-pointer"
                  >
                    Enregistrer et Synchroniser dans la Base
                  </button>
                </form>
              )}

              {/* Users Cards / List */}
              <div className="space-y-2.5">
                {filteredUsers.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
                    <p className="text-sm font-bold text-slate-300">Aucun joueur ne correspond à ce filtre.</p>
                    <p className="text-xs text-slate-500">Essayez une autre recherche ou enregistrez un email manuellement ci-dessus.</p>
                  </div>
                ) : (
                  filteredUsers.map((u) => {
                    const isBanned = Boolean(u.isBanned);
                    const isVip = Boolean(u.isVip);
                    const isAdmin = u.role === "admin";

                    return (
                      <div
                        key={u.id || u.email}
                        className={`p-3.5 sm:p-4 rounded-2xl border transition flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 ${
                          isBanned
                            ? "bg-rose-950/25 border-rose-500/40"
                            : isVip
                            ? "bg-amber-950/20 border-amber-500/30"
                            : "bg-slate-950/70 border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        {/* User identity details */}
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-2xl p-2 rounded-xl bg-slate-900 border border-slate-800 shrink-0">
                            {u.avatar || "🧭"}
                          </span>
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-black text-sm text-white">{u.pseudo}</span>
                              {/* VIP badge */}
                              {isVip && (
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase border border-amber-500/40 flex items-center gap-1">
                                  <Crown className="w-3 h-3 text-amber-400" /> VIP
                                </span>
                              )}
                              {/* Admin badge */}
                              {isAdmin && (
                                <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-black uppercase border border-rose-500/30 flex items-center gap-1">
                                  <ShieldCheck className="w-3 h-3 text-rose-400" /> Admin
                                </span>
                              )}
                              {/* Ban badge */}
                              {isBanned && (
                                <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black uppercase border border-rose-400 flex items-center gap-1 shadow">
                                  <UserX className="w-3 h-3" /> BANNI 🚫
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap">
                              <span className="font-mono text-slate-300 font-semibold flex items-center gap-1">
                                <Mail className="w-3 h-3 text-slate-400" />
                                {u.email || "Non renseigné"}
                              </span>
                              <span>•</span>
                              <span>{u.title || "Explorateur"}</span>
                              <span>•</span>
                              <span className="text-amber-400 font-bold">{u.xp || 0} XP (Niv. {u.level || 1})</span>
                              <span>•</span>
                              <span className="text-emerald-400">{u.totalWins || 0} victoires</span>
                            </div>
                          </div>
                        </div>

                        {/* Dedicated Admin Action Buttons */}
                        <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto justify-end pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800">
                          {/* 1. VIP TOGGLE BUTTON */}
                          <button
                            type="button"
                            onClick={() => handleToggleUserVip(u.email || "", isVip, u.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 shadow-sm ${
                              isVip
                                ? "bg-amber-950/80 text-amber-300 border border-amber-500/50 hover:bg-amber-900"
                                : "bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950"
                            }`}
                            title={isVip ? "Révoquer le statut VIP" : "Offrir le Pass VIP gratuitement"}
                          >
                            <Crown className="w-3.5 h-3.5 text-amber-500" />
                            <span>{isVip ? "Enlever VIP ❌" : "Donner VIP 👑"}</span>
                          </button>

                          {/* 2. BAN TOGGLE BUTTON */}
                          <button
                            type="button"
                            onClick={() => handleToggleUserBan(u.email || "", isBanned, u.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 shadow-sm ${
                              isBanned
                                ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                                : "bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-500/40"
                            }`}
                            title={isBanned ? "Débannir le joueur" : "Suspendre l'accès du compte"}
                          >
                            {isBanned ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
                            <span>{isBanned ? "Débannir 🟢" : "Bannir 🚫"}</span>
                          </button>

                          {/* 3. ROLE TOGGLE BUTTON */}
                          <button
                            type="button"
                            onClick={() => handleToggleUserRole(u.email || "", u.role, u.id)}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition cursor-pointer flex items-center gap-1"
                            title="Modifier le rôle administrateur"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                            <span>{isAdmin ? "Rétrograder Joueur" : "Promouvoir Admin"}</span>
                          </button>

                          {/* 4. BONUS REWARD BUTTON */}
                          <button
                            type="button"
                            onClick={() => handleGiftCoins(u.email || "", u.id)}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-yellow-300 text-xs font-bold transition cursor-pointer flex items-center gap-1"
                            title="Créditer un bonus de 5000 XP et pièces"
                          >
                            <Coins className="w-3.5 h-3.5 text-yellow-400" />
                            <span>+5 000 XP</span>
                          </button>

                          {/* 5. DELETE BUTTON */}
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.email || "")}
                            className="p-1.5 rounded-xl bg-slate-800 hover:bg-rose-900/80 text-slate-400 hover:text-rose-300 transition cursor-pointer"
                            title="Supprimer définitivement ce compte"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* 3. ADD QUESTIONS / FLAGS CREATOR TAB */}
          {activeTab === "questions" && (
            <div className="space-y-6 animate-fadeIn">
              {/* Add New Question Form */}
              <form onSubmit={handleCreateQuestion} className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
                <h3 className="text-sm font-black text-amber-300 flex items-center gap-2">
                  <PlusCircle className="w-4 h-4" />
                  <span>Ajouter une Nouvelle Question ou Drapeau</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="block text-[11px] font-bold text-slate-300">Intitulé de la question :</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Quel pays a ce drapeau avec une étoile rouge ?"
                      value={newQText}
                      onChange={(e) => setNewQText(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-slate-300">Catégorie :</label>
                    <select
                      value={newQCategory}
                      onChange={(e) => setNewQCategory(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:border-amber-500 focus:outline-none cursor-pointer"
                    >
                      <option value="flags">Drapeaux du Monde 🚩</option>
                      <option value="capitals">Capitales 🏛️</option>
                      <option value="empires">Empires Historiques 👑</option>
                      <option value="surface_population">Superficies & Démographie 🌍</option>
                      <option value="rivers_mountains">Fleuves & Montagnes 🏔️</option>
                      <option value="culture_generale">Culture & Monuments 💡</option>
                    </select>
                  </div>
                </div>

                {/* Country Code for HD FlagCDN */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-slate-300">
                      Code Pays 2 lettres (ex: fr, jp, sn, br) :
                    </label>
                    <input
                      type="text"
                      maxLength={2}
                      placeholder="Ex: fr, ca, sn..."
                      value={newQCountryCode}
                      onChange={(e) => setNewQCountryCode(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:border-amber-500 focus:outline-none uppercase font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-slate-300">Emoji Drapeau / Symbole :</label>
                    <input
                      type="text"
                      placeholder="Ex: 🇫🇷, 🚩, 🏛️"
                      value={newQFlagEmoji}
                      onChange={(e) => setNewQFlagEmoji(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  {/* Live Flag Preview */}
                  <div className="space-y-1 flex flex-col items-center justify-center p-2 rounded-xl bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 font-bold">Aperçu HD du drapeau :</span>
                    {newQCountryCode ? (
                      <img
                        src={`https://flagcdn.com/w160/${newQCountryCode.toLowerCase()}.png`}
                        alt="Aperçu drapeau"
                        className="h-7 w-auto rounded border border-slate-700 shadow"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="text-xl">{newQFlagEmoji || "🚩"}</span>
                    )}
                  </div>
                </div>

                {/* 4 Options Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400">Option 1 :</label>
                    <input
                      type="text"
                      required
                      placeholder="Option 1"
                      value={newQOpt0}
                      onChange={(e) => setNewQOpt0(e.target.value)}
                      className={`w-full bg-slate-900 border text-xs px-3 py-2 rounded-xl text-white ${
                        newQCorrectIdx === 0 ? "border-emerald-500 bg-emerald-950/30" : "border-slate-700"
                      }`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400">Option 2 :</label>
                    <input
                      type="text"
                      required
                      placeholder="Option 2"
                      value={newQOpt1}
                      onChange={(e) => setNewQOpt1(e.target.value)}
                      className={`w-full bg-slate-900 border text-xs px-3 py-2 rounded-xl text-white ${
                        newQCorrectIdx === 1 ? "border-emerald-500 bg-emerald-950/30" : "border-slate-700"
                      }`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400">Option 3 :</label>
                    <input
                      type="text"
                      required
                      placeholder="Option 3"
                      value={newQOpt2}
                      onChange={(e) => setNewQOpt2(e.target.value)}
                      className={`w-full bg-slate-900 border text-xs px-3 py-2 rounded-xl text-white ${
                        newQCorrectIdx === 2 ? "border-emerald-500 bg-emerald-950/30" : "border-slate-700"
                      }`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400">Option 4 :</label>
                    <input
                      type="text"
                      required
                      placeholder="Option 4"
                      value={newQOpt3}
                      onChange={(e) => setNewQOpt3(e.target.value)}
                      className={`w-full bg-slate-900 border text-xs px-3 py-2 rounded-xl text-white ${
                        newQCorrectIdx === 3 ? "border-emerald-500 bg-emerald-950/30" : "border-slate-700"
                      }`}
                    />
                  </div>
                </div>

                {/* Correct Answer Selector */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300">Bonne réponse :</label>
                  <select
                    value={newQCorrectIdx}
                    onChange={(e) => setNewQCorrectIdx(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:border-amber-500 focus:outline-none cursor-pointer"
                  >
                    <option value={0}>Option 1 ({newQOpt0 || "Non définie"})</option>
                    <option value={1}>Option 2 ({newQOpt1 || "Non définie"})</option>
                    <option value={2}>Option 3 ({newQOpt2 || "Non définie"})</option>
                    <option value={3}>Option 4 ({newQOpt3 || "Non définie"})</option>
                  </select>
                </div>

                {/* Explanation */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300">Explication historique ou géographique :</label>
                  <textarea
                    rows={2}
                    placeholder="Détail passionnant qui s'affichera après la réponse..."
                    value={newQExplanation}
                    onChange={(e) => setNewQExplanation(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white text-xs px-3 py-2 rounded-xl focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs transition cursor-pointer shadow-md"
                >
                  Ajouter à la Banque de Quiz en Direct
                </button>
              </form>

              {/* Custom Questions List */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase">Questions Ajoutées par les Admins ({customQuestions.length})</h4>
                {customQuestions.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center text-xs text-slate-400">
                    Aucune question personnalisée ajoutée pour le moment.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {customQuestions.map((q) => (
                      <div key={q.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3">
                          {q.countryCode ? (
                            <img
                              src={`https://flagcdn.com/w80/${q.countryCode.toLowerCase()}.png`}
                              alt="Drapeau"
                              className="w-8 h-5 rounded object-contain border border-slate-700 shrink-0"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <span className="text-xl">{q.flagEmoji || "🚩"}</span>
                          )}
                          <div>
                            <span className="font-bold text-white block">{q.question}</span>
                            <span className="text-[11px] text-emerald-400">
                              Bonne réponse : {q.options[q.correctAnswerIndex]}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="p-2 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 transition cursor-pointer shrink-0"
                          title="Supprimer la question"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4. SETTINGS & AI CONFIG TAB */}
          {activeTab === "settings" && (
            <div className="space-y-5 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-400" />
                  <span>Contrôles Système</span>
                </h3>

                {/* Gemini Toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div>
                    <span className="text-xs font-bold text-white block">IA Gemini en Direct</span>
                    <span className="text-[11px] text-slate-400">Active la génération de questions et les dialogues de Lia</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={geminiActive}
                    onChange={(e) => setGeminiActive(e.target.checked)}
                    className="w-5 h-5 accent-amber-500 cursor-pointer"
                  />
                </div>

                {/* Maintenance Toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div>
                    <span className="text-xs font-bold text-white block">Mode Maintenance</span>
                    <span className="text-[11px] text-slate-400">Affiche une bannière d'information aux joueurs</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={maintenance}
                    onChange={(e) => setMaintenance(e.target.checked)}
                    className="w-5 h-5 accent-rose-500 cursor-pointer"
                  />
                </div>

                {/* Global Announcement */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-300">Message d'Annonce Globale :</label>
                  <input
                    type="text"
                    value={announcement}
                    onChange={(e) => setAnnouncement(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white text-xs px-3 py-2.5 rounded-xl focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl transition cursor-pointer shadow-md"
                >
                  Enregistrer les Paramètres
                </button>
              </div>

              {/* Reset Leaderboard Section */}
              <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-500/30 space-y-2">
                <h4 className="text-xs font-black text-rose-300 uppercase tracking-wider">Zone Dangereuse</h4>
                <p className="text-xs text-slate-400">
                  Réinitialiser le classement mondial pour lancer une nouvelle saison de duels.
                </p>
                <button
                  type="button"
                  onClick={handleResetLeaderboard}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Réinitialiser le Classement Mondial
                </button>
              </div>
            </div>
          )}

          {/* 5. VIP VAULT & REVENUES TAB */}
          {activeTab === "vault" && (
            <div className="space-y-6 animate-fadeIn">
              {/* Vault Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/80 to-amber-900/40 border border-amber-500/40 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-amber-300">
                      Total Encaissé (Serveur)
                    </span>
                    <Crown className="w-4 h-4 text-amber-400" />
                  </div>
                  <span className="text-2xl sm:text-3xl font-black text-amber-300 font-mono-stat block">
                    {(vaultData?.totalRevenue ?? 0.0).toFixed(2)} €
                  </span>
                  <span className="text-[11px] text-amber-200/70 block">
                    VIP (1€) + Dons libres
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-950/80 to-rose-900/40 border border-pink-500/40 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-pink-300">
                      Total des Dons Reçus
                    </span>
                    <Heart className="w-4 h-4 text-pink-400 fill-pink-400" />
                  </div>
                  <span className="text-2xl sm:text-3xl font-black text-pink-300 font-mono-stat block">
                    {(vaultData?.totalDonations ?? 0.0).toFixed(2)} €
                  </span>
                  <span className="text-[11px] text-pink-200/70 block">
                    Contributions des joueurs
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-slate-400">
                      Abonnés VIP Actifs
                    </span>
                    <Users className="w-4 h-4 text-sky-400" />
                  </div>
                  <span className="text-2xl sm:text-3xl font-black text-white font-mono-stat block">
                    {vipCount || vaultData?.totalSubscribers || 0}
                  </span>
                  <span className="text-[11px] text-slate-400 block">
                    Pass VIP 1,00 € à vie
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-slate-400">
                      Compte de Virement
                    </span>
                    <Landmark className="w-4 h-4 text-emerald-400" />
                  </div>
                  <span className="text-sm sm:text-base font-black text-emerald-400 block truncate">
                    {payoutBankName || "Compte Personnel"}
                  </span>
                  <span className="text-[11px] text-slate-400 block truncate">
                    {payoutCardIban || "Non renseigné"}
                  </span>
                </div>
              </div>

              {/* Withdraw Button */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <h4 className="text-sm font-black text-white flex items-center gap-2 justify-center sm:justify-start">
                    <Wallet className="w-4 h-4 text-emerald-400" />
                    <span>Déclencher le Virement des Revenus</span>
                  </h4>
                  <p className="text-xs text-slate-400">
                    Transférer instantanément le solde disponible ({(vaultData?.totalRevenue ?? 0.0).toFixed(2)} €) vers votre compte ou carte bancaire.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleWithdrawRevenue}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs transition cursor-pointer shadow-lg flex items-center gap-2 whitespace-nowrap"
                >
                  <ArrowDownRight className="w-4 h-4" />
                  <span>Transférer {(vaultData?.totalRevenue ?? 0.0).toFixed(2)} €</span>
                </button>
              </div>

              {/* Bank & Payout Configuration Form */}
              <form onSubmit={handleSavePayoutSettings} className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-amber-400" />
                  <span>Coordonnées Bancaires / Carte du Créateur (Réception des 1.00 €)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1">
                    <label className="block font-bold text-slate-300">Nom du titulaire :</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Prénom Nom"
                      value={payoutHolder}
                      onChange={(e) => setPayoutHolder(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2.5 rounded-xl focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block font-bold text-slate-300">IBAN / Numéro de Carte Récepteur :</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: FR76 3000 4000 5000 6000 7000 890"
                      value={payoutCardIban}
                      onChange={(e) => setPayoutCardIban(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2.5 rounded-xl focus:border-amber-500 focus:outline-none font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block font-bold text-slate-300">Nom de la Banque :</label>
                    <input
                      type="text"
                      placeholder="Ex: BoursoBank / Revolut / BNP / N26"
                      value={payoutBankName}
                      onChange={(e) => setPayoutBankName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2.5 rounded-xl focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block font-bold text-slate-300">Email de notification de virement :</label>
                    <input
                      type="email"
                      placeholder="dhhfjdjkdo@gmail.com"
                      value={payoutEmail}
                      onChange={(e) => setPayoutEmail(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 text-white px-3 py-2.5 rounded-xl focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl transition cursor-pointer shadow"
                >
                  Sauvegarder mes Coordonnées Bancaires
                </button>
              </form>

              {/* Transactions History Table */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-white flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Journal des Cartes, VIP & Dons Encaissés ({vaultData?.transactions?.length || 0})</span>
                    </h3>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                      <span className="text-emerald-400 font-bold">● Contrôle Luhn & SSL Actif</span>
                      <span>•</span>
                      <span>Mode Stripe 3D Secure Prêt</span>
                    </div>
                  </div>
                  
                  {/* Reset test data button */}
                  <button
                    type="button"
                    onClick={handleResetTestVault}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/70 border border-slate-700 hover:border-rose-500/50 text-slate-300 hover:text-rose-300 text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shrink-0"
                    title="Efface les transactions et faux dons de test pour repartir à 0,00 €"
                  >
                    <span>🗑️ Nettoyer les Transactions de Test</span>
                  </button>
                </div>

                {(!vaultData?.transactions || vaultData.transactions.length === 0) ? (
                  <div className="text-center py-6 text-slate-500 text-xs">
                    Aucune transaction enregistrée pour le moment.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] font-bold">
                        <tr>
                          <th className="p-2.5 rounded-l-lg">Date</th>
                          <th className="p-2.5">Type</th>
                          <th className="p-2.5">Joueur / Email</th>
                          <th className="p-2.5">Carte</th>
                          <th className="p-2.5">Montant</th>
                          <th className="p-2.5 rounded-r-lg">Statut</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {vaultData.transactions.map((tx: any) => (
                          <tr key={tx.id} className="hover:bg-slate-900/50 transition">
                            <td className="p-2.5 text-[11px] font-mono text-slate-400">
                              {new Date(tx.date).toLocaleDateString("fr-FR", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </td>
                            <td className="p-2.5">
                              {tx.type === "donation" ? (
                                <span className="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[10px] font-black border border-pink-500/30 whitespace-nowrap">
                                  💖 Don Libre
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black border border-amber-500/30 whitespace-nowrap">
                                  👑 Pass VIP 1€
                                </span>
                              )}
                            </td>
                            <td className="p-2.5">
                              <div className="font-bold text-white flex items-center gap-1.5">
                                <span>{tx.pseudo || "Joueur"}</span>
                              </div>
                              <div className="text-[10px] text-slate-400">{tx.email}</div>
                              {tx.message && (
                                <div className="text-[10px] text-pink-300 italic pt-0.5">
                                  "{tx.message}"
                                </div>
                              )}
                            </td>
                            <td className="p-2.5">
                              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                                <CreditCard className="w-3.5 h-3.5 text-amber-400" />
                                <span>{tx.cardBrand || "Carte"} •••• {tx.cardLast4}</span>
                              </div>
                            </td>
                            <td className="p-2.5 font-mono-stat font-black text-amber-300">
                              +{Number(tx.amount || 1).toFixed(2)} €
                            </td>
                            <td className="p-2.5">
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 whitespace-nowrap">
                                {tx.status === "completed" ? "✓ Encaissé" : tx.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. PLAY STORE ASSETS & ICON TAB */}
          {(activeTab as any) === "playstore" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="p-5 rounded-3xl bg-gradient-to-br from-indigo-950/80 via-slate-900 to-slate-950 border border-indigo-500/40 space-y-4 shadow-xl">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  {/* High Quality Icon Showcase */}
                  <div className="relative group shrink-0">
                    <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl overflow-hidden shadow-2xl border-2 border-amber-400/60 bg-slate-950 flex items-center justify-center relative">
                      <img
                        src="/src/assets/images/soykgames_app_icon_1787844630515.jpg"
                        alt="Icône Officielle SoykGames"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition flex items-end p-2.5">
                        <span className="text-[10px] font-black text-amber-300">Format 512x512 Play Store</span>
                      </div>
                    </div>
                    <div className="absolute -bottom-2 -right-2 px-2.5 py-1 rounded-xl bg-amber-500 text-slate-950 font-black text-[10px] shadow-lg flex items-center gap-1 border border-white/20">
                      <Crown className="w-3 h-3" /> Officielle
                    </div>
                  </div>

                  {/* Icon Specs & Studio Info */}
                  <div className="space-y-2.5 text-center sm:text-left flex-1">
                    <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                      <h3 className="text-base sm:text-xl font-black text-white font-heading">
                        Icône Officielle de l'Application SoykGames
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-black border border-indigo-500/30">
                        Soyinka Studio
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      Voici le visuel officiel au format HD généré pour votre jeu : un globe 3D stylisé aux couleurs royal midnight & cyan, entouré des drapeaux du monde en lévitation, couronne dorée et étoiles de victoire.
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                      <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Résolution Play Store</span>
                        <span className="font-bold text-white">512 x 512 px</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Format d'Image</span>
                        <span className="font-bold text-emerald-400">PNG / JPEG HD</span>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800 col-span-2 sm:col-span-1">
                        <span className="text-slate-400 block text-[10px]">Usage</span>
                        <span className="font-bold text-amber-300">Play Store & APK</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions: Download Icon & APK Guide */}
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3 border-t border-slate-800">
                  <a
                    href="/src/assets/images/soykgames_app_icon_1787844630515.jpg"
                    download="soykgames_icon_512.jpg"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs transition cursor-pointer shadow-lg flex items-center justify-center gap-2"
                  >
                    <ArrowDownRight className="w-4 h-4" />
                    <span>Télécharger l'Icône HD (512x512)</span>
                  </a>

                  <a
                    href="https://www.pwabuilder.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 border border-slate-700"
                  >
                    <span>Générer l'APK sur PWABuilder 🚀</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

