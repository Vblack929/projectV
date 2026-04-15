import { supabase, isSupabaseConfigured } from "../lib/supabase";
import type { Profile, Aura, EnergyPreference } from "../types";

export async function completeOnboarding(
  userId: string,
  displayName: string,
  energyPreference: EnergyPreference,
  auraHue: number,
  auraSeed: number
): Promise<{ profile: Profile; aura: Aura } | null> {
  if (!supabase) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .update({
      display_name: displayName,
      energy_preference: energyPreference,
      onboarding_completed: true,
    })
    .eq("id", userId)
    .select()
    .single();

  if (profileError) throw profileError;

  const { data: aura, error: auraError } = await supabase
    .from("auras")
    .insert({
      user_id: userId,
      aura_seed: auraSeed,
      base_hue: auraHue,
      level: 1,
      equipped_glow_ids: [],
    })
    .select()
    .single();

  if (auraError) throw auraError;

  return {
    profile: profile as Profile,
    aura: aura as Aura,
  };
}

export async function fetchAura(userId: string): Promise<Aura | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("auras")
    .select("*")
    .eq("user_id", userId)
    .single();
  if (error) return null;
  return data as Aura;
}

export { isSupabaseConfigured };
