import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { PaletteColors } from "../types";
import { defaultPalette } from "../constants/theme";

interface UIState {
  activePalette: PaletteColors;
  activePaletteId: string;
  unlockedPaletteIds: string[];
  isSosMode: boolean;
  isLoading: boolean;

  setPalette: (paletteId: string, colors: PaletteColors) => void;
  resetPalette: () => void;
  unlockPalette: (paletteId: string) => void;
  isPaletteUnlocked: (paletteId: string) => boolean;
  enterSosMode: () => void;
  exitSosMode: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      activePalette: defaultPalette,
      activePaletteId: "default",
      unlockedPaletteIds: ["default"],
      isSosMode: false,
      isLoading: false,

      setPalette: (paletteId, colors) =>
        set({ activePalette: colors, activePaletteId: paletteId }),

      resetPalette: () =>
        set({ activePalette: defaultPalette, activePaletteId: "default" }),

      unlockPalette: (paletteId) =>
        set((s) => {
          if (s.unlockedPaletteIds.includes(paletteId)) return s;
          return { unlockedPaletteIds: [...s.unlockedPaletteIds, paletteId] };
        }),

      isPaletteUnlocked: (paletteId) =>
        get().unlockedPaletteIds.includes(paletteId),

      enterSosMode: () => set({ isSosMode: true }),
      exitSosMode: () => set({ isSosMode: false }),
    }),
    {
      name: "aura-ui-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        activePalette: state.activePalette,
        activePaletteId: state.activePaletteId,
        unlockedPaletteIds: state.unlockedPaletteIds,
      }),
    }
  )
);
