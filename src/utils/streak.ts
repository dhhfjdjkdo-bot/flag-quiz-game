export interface DailyStreakData {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string; // "YYYY-MM-DD"
  lastClaimDate: string;  // "YYYY-MM-DD"
  totalDaysPlayed: number;
  history: string[]; // List of recent active dates
}

const STREAK_STORAGE_KEY = "soykgames_daily_streak_v2";

// Helper to get formatted date string in local timezone
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateString(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const year = yesterday.getFullYear();
  const month = String(yesterday.getMonth() + 1).padStart(2, "0");
  const day = String(yesterday.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDailyStreak(): DailyStreakData {
  if (typeof window === "undefined") {
    return {
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: getTodayDateString(),
      lastClaimDate: "",
      totalDaysPlayed: 1,
      history: [getTodayDateString()],
    };
  }

  try {
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);
    if (!raw) {
      const initial: DailyStreakData = {
        currentStreak: 1,
        longestStreak: 1,
        lastActiveDate: getTodayDateString(),
        lastClaimDate: "",
        totalDaysPlayed: 1,
        history: [getTodayDateString()],
      };
      localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }

    const data: DailyStreakData = JSON.parse(raw);
    const today = getTodayDateString();
    const yesterday = getYesterdayDateString();

    // Check if streak needs evaluation
    if (data.lastActiveDate === today) {
      // Already active today, streak is valid
      return data;
    } else if (data.lastActiveDate === yesterday) {
      // Last active yesterday: when user plays today, streak will increase
      return data;
    } else {
      // Missed more than 1 day: Streak broke, reset to 0 until played today (or 1 on login)
      return data;
    }
  } catch {
    return {
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: getTodayDateString(),
      lastClaimDate: "",
      totalDaysPlayed: 1,
      history: [getTodayDateString()],
    };
  }
}

/**
 * Record that user played today and increment consecutive streak if applicable
 */
export function recordDailyPlay(): {
  data: DailyStreakData;
  isNewDay: boolean;
  streakIncremented: boolean;
} {
  const current = getDailyStreak();
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();

  let newStreak = current.currentStreak;
  let isNewDay = false;
  let streakIncremented = false;

  if (current.lastActiveDate === today) {
    // Already played today
    isNewDay = false;
  } else if (current.lastActiveDate === yesterday) {
    // Played yesterday -> consecutive streak +1!
    newStreak = current.currentStreak + 1;
    isNewDay = true;
    streakIncremented = true;
  } else {
    // Broke streak (> 1 day gap) or brand new
    newStreak = 1;
    isNewDay = true;
    streakIncremented = false;
  }

  const updated: DailyStreakData = {
    ...current,
    currentStreak: newStreak,
    longestStreak: Math.max(current.longestStreak, newStreak),
    lastActiveDate: today,
    totalDaysPlayed: current.lastActiveDate === today ? current.totalDaysPlayed : current.totalDaysPlayed + 1,
    history: current.history.includes(today) ? current.history : [...current.history.slice(-14), today],
  };

  try {
    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(updated));
  } catch {}

  return { data: updated, isNewDay, streakIncremented };
}

/**
 * Calculate reward values based on current streak
 */
export function getStreakRewardDetails(streak: number) {
  const multiplier = Math.min(5, 1 + (streak - 1) * 0.25);
  const baseCoins = 150;
  const baseStars = 10;
  const baseXp = 100;

  return {
    coins: Math.round(baseCoins * multiplier),
    stars: Math.round(baseStars * Math.min(3, 1 + Math.floor(streak / 3))),
    xp: Math.round(baseXp * multiplier),
    multiplier: parseFloat(multiplier.toFixed(2)),
  };
}

/**
 * Claim today's daily streak reward
 */
export function claimDailyReward(): {
  success: boolean;
  coins: number;
  stars: number;
  xp: number;
  streak: number;
} | null {
  const data = getDailyStreak();
  const today = getTodayDateString();

  if (data.lastClaimDate === today) {
    // Already claimed today
    return null;
  }

  const reward = getStreakRewardDetails(data.currentStreak);

  const updated: DailyStreakData = {
    ...data,
    lastClaimDate: today,
  };

  try {
    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(updated));
  } catch {}

  return {
    success: true,
    coins: reward.coins,
    stars: reward.stars,
    xp: reward.xp,
    streak: data.currentStreak,
  };
}

/**
 * Convenience alias for recordDailyPlay used at app startup
 */
export function recordDailyLogin(): DailyStreakData {
  const res = recordDailyPlay();
  return res.data;
}

