import { useCallback } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { SafeArea } from "../../src/components/ui/SafeArea";
import { AuraOrb } from "../../src/components/aura/AuraOrb";
import { MicroStepRow } from "../../src/components/tasks/MicroStepRow";
import { useAuthStore } from "../../src/store/useAuthStore";
import { useGameStore } from "../../src/store/useGameStore";
import { useAuraStore } from "../../src/store/useAuraStore";
import { useTaskStore } from "../../src/store/useTaskStore";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomeScreen() {
  const displayName = useAuthStore((s) => s.profile?.display_name);
  const focusEnergy = useGameStore((s) => s.focusEnergy);
  const auraLevel = useGameStore((s) => s.auraLevel);
  const streak = useGameStore((s) => s.streak);
  const totalSparks = useGameStore((s) => s.totalSparks);
  const aura = useAuraStore((s) => s.aura);

  const tasks = useTaskStore((s) => s.tasks);
  const microSteps = useTaskStore((s) => s.microSteps);
  const sparkMicroStep = useTaskStore((s) => s.sparkMicroStep);

  const activeTasks = tasks.filter(
    (t) => t.status !== "completed" && t.status !== "archived"
  );
  const pendingSteps = microSteps.filter((ms) => ms.status === "pending");
  const nextSteps = pendingSteps.slice(0, 5);

  const handleSpark = useCallback(
    (stepId: string) => sparkMicroStep(stepId),
    [sparkMicroStep]
  );

  const hasContent = activeTasks.length > 0;

  return (
    <SafeArea>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header with orb */}
        <View className="flex-row items-center px-5 pt-4">
          <View className="flex-1">
            <Text className="text-sm text-muted">{getGreeting()}</Text>
            <Text className="text-2xl font-bold tracking-tight text-text">
              {displayName || "Friend"}
            </Text>
          </View>
          <AuraOrb
            hue={aura?.base_hue ?? 270}
            size={64}
            seed={aura?.aura_seed ?? 42}
            level={auraLevel}
            pulseSpeed={1 + Math.min(totalSparks * 0.01, 1)}
          />
        </View>

        {/* Stats row */}
        <View className="mt-4 flex-row gap-3 px-5">
          <View className="flex-1 items-center rounded-2xl bg-card py-3">
            <Text className="text-xl font-bold text-accent">{focusEnergy}</Text>
            <Text className="text-xs text-muted">Focus Energy</Text>
          </View>
          <View className="flex-1 items-center rounded-2xl bg-card py-3">
            <Text className="text-xl font-bold text-accent">{auraLevel}</Text>
            <Text className="text-xs text-muted">Level</Text>
          </View>
          <View className="flex-1 items-center rounded-2xl bg-card py-3">
            <Text className="text-xl font-bold text-accent">
              {streak > 0 ? `${streak}d` : "—"}
            </Text>
            <Text className="text-xs text-muted">Streak</Text>
          </View>
        </View>

        {/* Quick tasks / next steps */}
        {hasContent ? (
          <View className="mt-6">
            <View className="flex-row items-center justify-between px-5">
              <Text className="text-lg font-bold text-text">Up Next</Text>
              <Pressable onPress={() => router.navigate("/(tabs)/tasks")}>
                <Text className="text-sm text-accent">See all</Text>
              </Pressable>
            </View>

            {nextSteps.length > 0 ? (
              <View className="mt-2 mx-5 overflow-hidden rounded-2xl bg-card">
                {nextSteps.map((step, i) => {
                  const task = tasks.find((t) => t.id === step.task_id);
                  return (
                    <View key={step.id}>
                      {i > 0 && <View className="mx-4 h-px bg-muted/10" />}
                      <View>
                        {task && (
                          <Text className="px-4 pt-2 text-xs text-muted">
                            {task.title}
                          </Text>
                        )}
                        <MicroStepRow step={step} onSpark={handleSpark} />
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View className="mx-5 mt-2 items-center rounded-2xl bg-card py-6">
                <Text className="text-base text-muted">
                  All caught up. Nice work.
                </Text>
              </View>
            )}

            {/* Summary bar */}
            <View className="mt-4 flex-row items-center justify-between px-5">
              <Text className="text-sm text-muted">
                {activeTasks.length} task{activeTasks.length !== 1 ? "s" : ""} active
              </Text>
              <Text className="text-sm text-muted">
                {pendingSteps.length} step{pendingSteps.length !== 1 ? "s" : ""} remaining
              </Text>
            </View>
          </View>
        ) : (
          <View className="mt-12 items-center px-8">
            <Text className="text-5xl">✨</Text>
            <Text className="mt-4 text-center text-xl font-semibold text-text">
              Ready to start?
            </Text>
            <Text className="mt-2 text-center text-base leading-6 text-muted">
              Head to Brain Dump and pour out everything on your mind. Aura
              will help you break it into tiny, sparkable steps.
            </Text>
            <Pressable
              onPress={() => router.navigate("/(tabs)/dump")}
              className="mt-6 rounded-2xl bg-accent px-8 py-3"
            >
              <Text className="text-base font-semibold text-white">
                Start a Brain Dump
              </Text>
            </Pressable>
          </View>
        )}

        <View className="h-8" />
      </ScrollView>
    </SafeArea>
  );
}
