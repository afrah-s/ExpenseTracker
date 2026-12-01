import { client } from "./client";

export type RewardEventItem = {
  _id: string;
  eventType: string;
  streakCount: number;
  message: string;
  createdAt: string;
};

export type StreakData = {
  currentStreak: number;
  longestStreak: number;
  lastLoggedDate: string | null;
  todayLogged: boolean;
  recentEvents?: RewardEventItem[];
};

export const getStreak = async (): Promise<StreakData> => {
  const { data } = await client.get("/rewards/streak");
  const d = data.data || {};
  return {
    currentStreak: d.currentStreak ?? d.saveStreak ?? 0,
    longestStreak: d.longestStreak ?? d.currentStreak ?? d.saveStreak ?? 0,
    lastLoggedDate: d.lastLoggedDate ?? d.lastStreakUpdate ?? null,
    todayLogged: d.todayLogged ?? false,
    recentEvents: d.recentEvents ?? [],
  };
};
