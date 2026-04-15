import { useState, useCallback } from "react";
import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { SafeArea } from "../src/components/ui/SafeArea";
import { Button } from "../src/components/ui/Button";
import { useTaskStore } from "../src/store/useTaskStore";
import { useUIStore } from "../src/store/useUIStore";

export default function SOSScreen() {
  const [phase, setPhase] = useState<"breathing" | "choice" | "done">("breathing");
  const tasks = useTaskStore((s) => s.tasks);
  const microSteps = useTaskStore((s) => s.microSteps);
  const sparkMicroStep = useTaskStore((s) => s.sparkMicroStep);
  const enterSosMode = useUIStore((s) => s.enterSosMode);
  const exitSosMode = useUIStore((s) => s.exitSosMode);

  const activeTasks = tasks.filter(
    (t) => t.status === "pending" || t.status === "active"
  );
  const pendingSteps = microSteps.filter((ms) => ms.status === "pending");
  const tinyStep = pendingSteps.sort(
    (a, b) => a.estimated_minutes - b.estimated_minutes
  )[0];

  const handleEnterSOS = useCallback(() => {
    enterSosMode();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setPhase("choice");
  }, [enterSosMode]);

  const handleRest = useCallback(() => {
    exitSosMode();
    setPhase("done");
  }, [exitSosMode]);

  const handleTinyTask = useCallback(() => {
    if (tinyStep) {
      sparkMicroStep(tinyStep.id);
    }
    exitSosMode();
    setPhase("done");
  }, [tinyStep, sparkMicroStep, exitSosMode]);

  return (
    <SafeArea>
      <View className="flex-1 px-6">
        <View className="flex-row items-center justify-end pt-4">
          <Pressable onPress={() => { exitSosMode(); router.back(); }} hitSlop={12}>
            <Text className="text-base text-muted">Close</Text>
          </Pressable>
        </View>

        {phase === "breathing" && (
          <View className="flex-1 items-center justify-center">
            <Text className="text-5xl">🫧</Text>
            <Text className="mt-6 text-center text-2xl font-bold text-text">
              It's okay.
            </Text>
            <Text className="mt-3 text-center text-base leading-7 text-muted">
              Your brain is overwhelmed and that's not a failure.{"\n"}
              Take a breath. Let's simplify.
            </Text>
            <Text className="mt-6 text-center text-sm text-muted">
              {activeTasks.length} task{activeTasks.length !== 1 ? "s" : ""} will be
              set aside.
            </Text>
            <View className="mt-10 w-full">
              <Button title="I'm ready" onPress={handleEnterSOS} />
            </View>
          </View>
        )}

        {phase === "choice" && (
          <View className="flex-1 items-center justify-center">
            <Text className="text-5xl">🌙</Text>
            <Text className="mt-6 text-center text-2xl font-bold text-text">
              Everything's swept away.
            </Text>
            <Text className="mt-3 text-center text-base leading-7 text-muted">
              {activeTasks.length} task{activeTasks.length !== 1 ? "s" : ""} collapsed.
              {"\n"}What feels right?
            </Text>

            <View className="mt-10 w-full gap-3">
              <Button title="I'll rest" variant="secondary" onPress={handleRest} />
              {tinyStep && (
                <Button
                  title={`Just one thing: "${tinyStep.title}" (~${tinyStep.estimated_minutes}min)`}
                  onPress={handleTinyTask}
                />
              )}
            </View>
          </View>
        )}

        {phase === "done" && (
          <View className="flex-1 items-center justify-center">
            <Text className="text-5xl">💜</Text>
            <Text className="mt-6 text-center text-2xl font-bold text-text">
              You did great.
            </Text>
            <Text className="mt-3 text-center text-base leading-7 text-muted">
              Tomorrow is a fresh start. Your Aura is here for you.
            </Text>
            <View className="mt-10 w-full">
              <Button
                title="Back to Home"
                onPress={() => {
                  router.replace("/(tabs)/home");
                }}
              />
            </View>
          </View>
        )}
      </View>
    </SafeArea>
  );
}
