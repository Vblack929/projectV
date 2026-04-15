import { useState, useEffect, useRef, useCallback } from "react";
import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { SafeArea } from "../src/components/ui/SafeArea";
import { Button } from "../src/components/ui/Button";
import { useGameStore } from "../src/store/useGameStore";

const DURATION_OPTIONS = [15, 25, 45, 60];
const FE_PER_COMPLETED_MINUTE = 0.5;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function PulseScreen() {
  const [phase, setPhase] = useState<"setup" | "active" | "done">("setup");
  const [duration, setDuration] = useState(25);
  const [remaining, setRemaining] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const addFocusEnergy = useGameStore((s) => s.addFocusEnergy);

  const startSession = useCallback(() => {
    setRemaining(duration * 60);
    setPhase("active");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [duration]);

  useEffect(() => {
    if (phase !== "active") return;

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          setPhase("done");
          const feBonus = Math.round(duration * FE_PER_COMPLETED_MINUTE);
          addFocusEnergy(feBonus);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [phase, duration, addFocusEnergy]);

  const progress = phase === "active" ? 1 - remaining / (duration * 60) : 0;

  return (
    <SafeArea>
      <View className="flex-1 px-6">
        {/* Header */}
        <View className="flex-row items-center justify-between pt-4">
          <Text className="text-2xl font-bold text-text">Pulse</Text>
          {phase !== "active" && (
            <Pressable onPress={() => router.back()} hitSlop={12}>
              <Text className="text-base text-muted">Close</Text>
            </Pressable>
          )}
        </View>

        {phase === "setup" && (
          <View className="flex-1 items-center justify-center">
            <Text className="text-center text-lg text-muted">
              How long do you want to focus?
            </Text>
            <View className="mt-6 flex-row gap-3">
              {DURATION_OPTIONS.map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setDuration(d)}
                  className={`rounded-2xl px-5 py-3 ${
                    duration === d ? "bg-accent" : "bg-card"
                  }`}
                >
                  <Text
                    className={`text-base font-semibold ${
                      duration === d ? "text-white" : "text-muted"
                    }`}
                  >
                    {d}m
                  </Text>
                </Pressable>
              ))}
            </View>
            <View className="mt-10 w-full">
              <Button title="Start Pulse" onPress={startSession} />
            </View>
          </View>
        )}

        {phase === "active" && (
          <View className="flex-1 items-center justify-center">
            <Text className="text-7xl font-bold tracking-tight text-text">
              {formatTime(remaining)}
            </Text>
            <Text className="mt-4 text-base text-muted">Stay with it. You've got this.</Text>

            {/* Progress bar */}
            <View className="mt-8 h-2 w-full overflow-hidden rounded-full bg-card">
              <View
                className="h-full rounded-full bg-accent"
                style={{ width: `${progress * 100}%` }}
              />
            </View>

            <View className="mt-10 w-full">
              <Button
                title="End Early"
                variant="ghost"
                onPress={() => {
                  if (intervalRef.current) clearInterval(intervalRef.current);
                  const elapsed = duration * 60 - remaining;
                  const feBonus = Math.round(
                    (elapsed / 60) * FE_PER_COMPLETED_MINUTE
                  );
                  if (feBonus > 0) addFocusEnergy(feBonus);
                  setPhase("done");
                }}
              />
            </View>
          </View>
        )}

        {phase === "done" && (
          <View className="flex-1 items-center justify-center">
            <Text className="text-5xl">✨</Text>
            <Text className="mt-4 text-2xl font-bold text-text">
              Pulse Complete
            </Text>
            <Text className="mt-2 text-base text-muted">
              +{Math.round(duration * FE_PER_COMPLETED_MINUTE)} Focus Energy earned
            </Text>
            <View className="mt-10 w-full">
              <Button title="Done" onPress={() => router.back()} />
            </View>
          </View>
        )}
      </View>
    </SafeArea>
  );
}
