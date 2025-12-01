// taskhero/storage/storage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task, UserStats } from "./types";

const TASKS_KEY = "tasks_list_v4"; // Ganti versi key agar data fresh & tidak error format lama
const STATS_KEY = "user_stats_v1";

// --- TASKS ---
export async function loadTasks(): Promise<Task[]> {
  try {
    const json = await AsyncStorage.getItem(TASKS_KEY);
    return json ? JSON.parse(json) : [];
  } catch {
    return [];
  }
}

export async function saveTasks(tasks: Task[]) {
  try {
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch {}
}

// --- STATS ---
export const initialStats: UserStats = {
  xp: 0,
  level: 1,
  streak: 0,
  lastCompletionDate: null,
};

export async function loadStats(): Promise<UserStats> {
  try {
    const json = await AsyncStorage.getItem(STATS_KEY);
    return json ? JSON.parse(json) : initialStats;
  } catch {
    return initialStats;
  }
}

export async function saveStats(stats: UserStats) {
  try {
    await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {}
} 