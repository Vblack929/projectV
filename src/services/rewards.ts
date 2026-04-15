import * as Haptics from "expo-haptics";
import { useGameStore } from "../store/useGameStore";
import { useUIStore } from "../store/useUIStore";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { paletteCatalog, type PaletteCatalogItem } from "../constants/theme";
import type { UserReward } from "../types";

export function getPaletteCatalog(): PaletteCatalogItem[] {
  return paletteCatalog;
}

export function buyPalette(paletteId: string): {
  success: boolean;
  reason?: string;
} {
  const item = paletteCatalog.find((p) => p.id === paletteId);
  if (!item) return { success: false, reason: "Palette not found" };

  const uiStore = useUIStore.getState();
  if (uiStore.isPaletteUnlocked(paletteId)) {
    return { success: false, reason: "Already unlocked" };
  }

  const gameStore = useGameStore.getState();
  const spent = gameStore.spendFocusEnergy(item.cost);
  if (!spent) {
    return { success: false, reason: "Not enough Focus Energy" };
  }

  uiStore.unlockPalette(paletteId);
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

  return { success: true };
}

export function equipPalette(paletteId: string): boolean {
  const item = paletteCatalog.find((p) => p.id === paletteId);
  if (!item) return false;

  const uiStore = useUIStore.getState();
  if (!uiStore.isPaletteUnlocked(paletteId)) return false;

  uiStore.setPalette(paletteId, item.colors);
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  return true;
}

// ─── Supabase CRUD ───────────────────────────────────────────────────────────

export async function fetchUserRewards(
  userId: string
): Promise<UserReward[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from("user_rewards")
    .select("*")
    .eq("user_id", userId);
  if (error) return [];
  return (data ?? []) as UserReward[];
}

export async function syncUnlockToSupabase(
  userId: string,
  rewardId: string
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from("user_rewards").upsert({
    user_id: userId,
    reward_id: rewardId,
    is_equipped: false,
  });
}

export async function syncEquipToSupabase(
  userId: string,
  rewardId: string
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase
    .from("user_rewards")
    .update({ is_equipped: false })
    .eq("user_id", userId)
    .eq("is_equipped", true);

  await supabase
    .from("user_rewards")
    .update({ is_equipped: true })
    .eq("user_id", userId)
    .eq("reward_id", rewardId);
}
