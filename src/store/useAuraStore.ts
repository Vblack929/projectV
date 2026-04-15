import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Aura } from "../types";

interface AuraState {
  aura: Aura | null;
  isGenerating: boolean;

  setAura: (aura: Aura) => void;
  updateHue: (hue: number) => void;
  equipGlow: (glowId: string) => void;
  unequipGlow: (glowId: string) => void;
  clearAura: () => void;
}

export const useAuraStore = create<AuraState>()(
  persist(
    (set) => ({
      aura: null,
      isGenerating: false,

      setAura: (aura) => set({ aura }),

      updateHue: (hue) =>
        set((state) => {
          if (!state.aura) return state;
          return { aura: { ...state.aura, base_hue: hue } };
        }),

      equipGlow: (glowId) =>
        set((state) => {
          if (!state.aura) return state;
          const ids = state.aura.equipped_glow_ids;
          if (ids.includes(glowId)) return state;
          return {
            aura: { ...state.aura, equipped_glow_ids: [...ids, glowId] },
          };
        }),

      unequipGlow: (glowId) =>
        set((state) => {
          if (!state.aura) return state;
          return {
            aura: {
              ...state.aura,
              equipped_glow_ids: state.aura.equipped_glow_ids.filter(
                (id) => id !== glowId
              ),
            },
          };
        }),

      clearAura: () => set({ aura: null }),
    }),
    {
      name: "aura-aura-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        aura: state.aura,
      }),
    }
  )
);
