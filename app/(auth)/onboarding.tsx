import { useState, useCallback } from "react";
import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import { SafeArea } from "../../src/components/ui/SafeArea";
import { Button } from "../../src/components/ui/Button";
import { Input } from "../../src/components/ui/Input";
import { AuraOrb } from "../../src/components/aura/AuraOrb";
import { useAuthStore } from "../../src/store/useAuthStore";
import { useAuraStore } from "../../src/store/useAuraStore";
import { completeOnboarding } from "../../src/services/auth";
import { isSupabaseConfigured } from "../../src/lib/supabase";
import type { EnergyPreference } from "../../src/types";

const ENERGY_OPTIONS: { value: EnergyPreference; label: string; desc: string }[] = [
  { value: "low", label: "Low", desc: "Fewer tasks, more breaks" },
  { value: "balanced", label: "Balanced", desc: "Steady pace with rests" },
  { value: "high", label: "High", desc: "Pack it in, I'm ready" },
];

const HUE_PRESETS = [
  { hue: 270, label: "Violet" },
  { hue: 200, label: "Ocean" },
  { hue: 160, label: "Emerald" },
  { hue: 30, label: "Amber" },
  { hue: 340, label: "Rose" },
  { hue: 50, label: "Gold" },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState("");
  const [hue, setHue] = useState(270);
  const [energy, setEnergy] = useState<EnergyPreference>("balanced");
  const [loading, setLoading] = useState(false);
  const [auraSeed] = useState(() => Math.floor(Math.random() * 1_000_000));

  const session = useAuthStore((s) => s.session);
  const setProfile = useAuthStore((s) => s.setProfile);
  const setAura = useAuraStore((s) => s.setAura);

  const handleComplete = useCallback(async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && session?.user) {
        const result = await completeOnboarding(
          session.user.id,
          displayName.trim() || "Friend",
          energy,
          hue,
          auraSeed
        );
        if (result) {
          setProfile(result.profile);
          setAura(result.aura);
        }
      } else {
        setProfile({
          id: "local",
          display_name: displayName.trim() || "Friend",
          onboarding_completed: true,
          morning_sync_time: "08:00",
          energy_preference: energy,
          active_palette_id: null,
          active_soundscape_id: null,
          focus_energy: 0,
          total_sparks: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
        setAura({
          id: "local",
          user_id: "local",
          aura_seed: auraSeed,
          base_hue: hue,
          level: 1,
          equipped_glow_ids: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }
      router.replace("/(tabs)/home");
    } catch {
      router.replace("/(tabs)/home");
    } finally {
      setLoading(false);
    }
  }, [session, displayName, energy, hue, auraSeed, setProfile, setAura]);

  return (
    <SafeArea>
      <View className="flex-1 px-6">
        {/* Progress dots */}
        <View className="mt-4 flex-row items-center justify-center gap-2">
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              className={`h-2 rounded-full ${i === step ? "w-8 bg-accent" : "w-2 bg-muted/40"}`}
            />
          ))}
        </View>

        {/* Step 0: Welcome + Name */}
        {step === 0 && (
          <View className="flex-1 justify-center">
            <Text className="text-center text-3xl font-bold tracking-tight text-text">
              Let's set up your Aura
            </Text>
            <Text className="mt-3 text-center text-base leading-6 text-muted">
              This takes less than a minute. First, what should we call you?
            </Text>
            <View className="mt-10">
              <Input
                placeholder="Your name"
                value={displayName}
                onChangeText={setDisplayName}
                autoFocus
              />
            </View>
            <View className="mt-8">
              <Button
                title="Next"
                onPress={() => setStep(1)}
                disabled={!displayName.trim()}
              />
            </View>
          </View>
        )}

        {/* Step 1: Aura Hue */}
        {step === 1 && (
          <View className="flex-1 items-center justify-center">
            <AuraOrb hue={hue} size={200} seed={auraSeed} />
            <Text className="mt-8 text-center text-2xl font-semibold text-text">
              Choose your Aura's color
            </Text>
            <Text className="mt-2 text-center text-sm text-muted">
              You can change this anytime
            </Text>
            <View className="mt-8 flex-row flex-wrap justify-center gap-3">
              {HUE_PRESETS.map((preset) => (
                <Pressable
                  key={preset.hue}
                  onPress={() => setHue(preset.hue)}
                  className={`rounded-2xl px-5 py-3 ${hue === preset.hue ? "bg-accent" : "bg-card"}`}
                >
                  <Text
                    className={`text-sm font-medium ${hue === preset.hue ? "text-white" : "text-muted"}`}
                  >
                    {preset.label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View className="mt-10 w-full flex-row gap-3">
              <View className="flex-1">
                <Button title="Back" variant="secondary" onPress={() => setStep(0)} />
              </View>
              <View className="flex-1">
                <Button title="Next" onPress={() => setStep(2)} />
              </View>
            </View>
          </View>
        )}

        {/* Step 2: Energy Preference */}
        {step === 2 && (
          <View className="flex-1 justify-center">
            <Text className="text-center text-2xl font-semibold text-text">
              What's your typical energy?
            </Text>
            <Text className="mt-2 text-center text-sm text-muted">
              This helps Aura plan your day realistically
            </Text>
            <View className="mt-8 gap-3">
              {ENERGY_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.value}
                  onPress={() => setEnergy(opt.value)}
                  className={`rounded-2xl p-5 ${energy === opt.value ? "border-2 border-accent bg-accent/10" : "border border-muted/20 bg-card"}`}
                >
                  <Text
                    className={`text-lg font-semibold ${energy === opt.value ? "text-accent" : "text-text"}`}
                  >
                    {opt.label}
                  </Text>
                  <Text className="mt-1 text-sm text-muted">{opt.desc}</Text>
                </Pressable>
              ))}
            </View>
            <View className="mt-10 w-full flex-row gap-3">
              <View className="flex-1">
                <Button title="Back" variant="secondary" onPress={() => setStep(1)} />
              </View>
              <View className="flex-1">
                <Button title="Let's go" loading={loading} onPress={handleComplete} />
              </View>
            </View>
          </View>
        )}
      </View>
    </SafeArea>
  );
}
