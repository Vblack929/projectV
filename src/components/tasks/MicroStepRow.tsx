import { useState, useRef, useEffect } from "react";
import { View, Text, Pressable, Animated } from "react-native";
import type { MicroStep } from "../../types";

interface MicroStepRowProps {
  step: MicroStep;
  onSpark: (stepId: string) => { feEarned: number } | null;
}

export function MicroStepRow({ step, onSpark }: MicroStepRowProps) {
  const [revealedFE, setRevealedFE] = useState<number | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (revealedFE !== null) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -20,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setTimeout(() => {
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }).start(() => setRevealedFE(null));
        }, 800);
      });
    }
  }, [revealedFE, fadeAnim, slideAnim]);

  const handleSpark = () => {
    const result = onSpark(step.id);
    if (result) {
      setRevealedFE(result.feEarned);
    }
  };

  const isSparked = step.status === "sparked";
  const isSkipped = step.status === "skipped";
  const isDone = isSparked || isSkipped;

  return (
    <View className="flex-row items-center px-4 py-3">
      <Pressable
        onPress={isDone ? undefined : handleSpark}
        disabled={isDone}
        hitSlop={8}
        className="relative mr-3"
      >
        <View
          className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
            isSparked
              ? "border-accent bg-accent"
              : isSkipped
                ? "border-muted/40 bg-muted/20"
                : "border-muted/50 bg-transparent"
          }`}
        >
          {isSparked && (
            <Text className="text-xs font-bold text-white">✓</Text>
          )}
        </View>
      </Pressable>

      <View className="flex-1">
        <Text
          className={`text-base ${
            isDone ? "text-muted line-through" : "text-text"
          }`}
        >
          {step.title}
        </Text>
        <Text className="mt-0.5 text-xs text-muted">
          ~{step.estimated_minutes}min
          {!isDone && " · ? FE"}
          {isSparked && ` · +${step.focus_energy_reward} FE`}
        </Text>
      </View>

      {revealedFE !== null && (
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
            position: "absolute",
            right: 16,
            top: 0,
          }}
        >
          <Text className="text-lg font-bold text-accent">
            +{revealedFE} FE
          </Text>
        </Animated.View>
      )}
    </View>
  );
}
