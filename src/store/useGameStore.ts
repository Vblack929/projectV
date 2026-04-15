import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

const LEVEL_THRESHOLDS = [0, 10, 25, 50, 100, 200, 350, 500, 750, 1000];

function computeLevel(totalSparks: number): number {
  let level = 1;
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalSparks >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
      break;
    }
  }
  return level;
}

function sparksToNextLevel(totalSparks: number): number | null {
  const level = computeLevel(totalSparks);
  if (level >= LEVEL_THRESHOLDS.length) return null;
  return LEVEL_THRESHOLDS[level] - totalSparks;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

interface GameState {
  focusEnergy: number;
  totalSparks: number;
  auraLevel: number;
  streak: number;
  lastSparkDate: string | null;

  addFocusEnergy: (amount: number) => void;
  spendFocusEnergy: (amount: number) => boolean;
  setFocusEnergy: (value: number) => void;
  incrementSparks: () => { leveledUp: boolean; newLevel: number };
  setTotalSparks: (value: number) => void;
  sparksToNextLevel: () => number | null;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      focusEnergy: 0,
      totalSparks: 0,
      auraLevel: 1,
      streak: 0,
      lastSparkDate: null,

      addFocusEnergy: (amount) =>
        set((state) => ({ focusEnergy: state.focusEnergy + amount })),

      spendFocusEnergy: (amount) => {
        const { focusEnergy } = get();
        if (focusEnergy < amount) return false;
        set({ focusEnergy: focusEnergy - amount });
        return true;
      },

      setFocusEnergy: (value) => set({ focusEnergy: value }),

      incrementSparks: () => {
        const { totalSparks, auraLevel, lastSparkDate, streak } = get();
        const newTotal = totalSparks + 1;
        const newLevel = computeLevel(newTotal);
        const leveledUp = newLevel > auraLevel;

        const today = getTodayKey();
        let newStreak = streak;
        if (lastSparkDate !== today) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayKey = yesterday.toISOString().slice(0, 10);
          newStreak = lastSparkDate === yesterdayKey ? streak + 1 : 1;
        }

        set({
          totalSparks: newTotal,
          auraLevel: newLevel,
          streak: newStreak,
          lastSparkDate: today,
        });

        return { leveledUp, newLevel };
      },

      setTotalSparks: (value) =>
        set({ totalSparks: value, auraLevel: computeLevel(value) }),

      sparksToNextLevel: () => sparksToNextLevel(get().totalSparks),
    }),
    {
      name: "aura-game-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        focusEnergy: state.focusEnergy,
        totalSparks: state.totalSparks,
        auraLevel: state.auraLevel,
        streak: state.streak,
        lastSparkDate: state.lastSparkDate,
      }),
    }
  )
);

export { LEVEL_THRESHOLDS };

/**
 * Variable ratio reward schedule for Focus Energy.
 * Called at micro-step creation time, not completion time,
 * to preserve the surprise element on Spark.
 */
export function generateFocusEnergyReward(): number {
  const roll = Math.random();
  if (roll < 0.5) return 5;
  if (roll < 0.8) return 10;
  if (roll < 0.95) return 15;
  return 25;
}
