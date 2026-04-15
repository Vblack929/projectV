import { useState, useEffect, useRef } from "react";
import { View, Text, ScrollView, Animated } from "react-native";
import * as Haptics from "expo-haptics";
import { SafeArea } from "../../src/components/ui/SafeArea";
import { AuraOrb } from "../../src/components/aura/AuraOrb";
import { RewardsShop } from "../../src/components/aura/RewardsShop";
import { useAuraStore } from "../../src/store/useAuraStore";
import { useGameStore } from "../../src/store/useGameStore";
import { LEVEL_THRESHOLDS } from "../../src/store/useGameStore";

export default function AuraScreen() {
  const aura = useAuraStore((s) => s.aura);
  const focusEnergy = useGameStore((s) => s.focusEnergy);
  const auraLevel = useGameStore((s) => s.auraLevel);
  const totalSparks = useGameStore((s) => s.totalSparks);
  const sparksToNext = useGameStore((s) => s.sparksToNextLevel());

  const [flash, setFlash] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const levelUpScale = useRef(new Animated.Value(0)).current;
  const levelUpOpacity = useRef(new Animated.Value(0)).current;

  const prevLevelRef = useRef(auraLevel);
  const prevFERef = useRef(focusEnergy);

  useEffect(() => {
    if (focusEnergy > prevFERef.current) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 500);
      return () => clearTimeout(t);
    }
    prevFERef.current = focusEnergy;
  }, [focusEnergy]);

  useEffect(() => {
    if (auraLevel > prevLevelRef.current) {
      setShowLevelUp(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      Animated.parallel([
        Animated.spring(levelUpScale, {
          toValue: 1,
          friction: 4,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.timing(levelUpOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setTimeout(() => {
          Animated.timing(levelUpOpacity, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }).start(() => {
            setShowLevelUp(false);
            levelUpScale.setValue(0);
          });
        }, 2000);
      });
    }
    prevLevelRef.current = auraLevel;
  }, [auraLevel, levelUpScale, levelUpOpacity]);

  const nextThreshold =
    auraLevel < LEVEL_THRESHOLDS.length
      ? LEVEL_THRESHOLDS[auraLevel]
      : null;
  const currentThreshold = LEVEL_THRESHOLDS[auraLevel - 1] ?? 0;
  const levelProgress =
    nextThreshold !== null
      ? (totalSparks - currentThreshold) / (nextThreshold - currentThreshold)
      : 1;

  return (
    <SafeArea>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Orb section */}
        <View className="items-center pt-6">
          <AuraOrb
            hue={aura?.base_hue ?? 270}
            size={240}
            seed={aura?.aura_seed ?? 42}
            level={auraLevel}
            pulseSpeed={1 + Math.min(totalSparks * 0.01, 1)}
            flash={flash}
          />

          {/* Level-up celebration overlay */}
          {showLevelUp && (
            <Animated.View
              style={{
                position: "absolute",
                top: 80,
                opacity: levelUpOpacity,
                transform: [{ scale: levelUpScale }],
              }}
            >
              <View className="rounded-2xl bg-accent/90 px-6 py-3">
                <Text className="text-center text-lg font-bold text-white">
                  Level {auraLevel}!
                </Text>
              </View>
            </Animated.View>
          )}

          <Text className="mt-6 text-2xl font-bold text-text">Your Aura</Text>

          {/* Stats row */}
          <View className="mt-4 flex-row gap-4">
            <View className="items-center rounded-2xl bg-card px-5 py-3">
              <Text className="text-2xl font-bold text-accent">{focusEnergy}</Text>
              <Text className="text-xs text-muted">Focus Energy</Text>
            </View>
            <View className="items-center rounded-2xl bg-card px-5 py-3">
              <Text className="text-2xl font-bold text-accent">{auraLevel}</Text>
              <Text className="text-xs text-muted">Level</Text>
            </View>
            <View className="items-center rounded-2xl bg-card px-5 py-3">
              <Text className="text-2xl font-bold text-accent">{totalSparks}</Text>
              <Text className="text-xs text-muted">Sparks</Text>
            </View>
          </View>

          {/* Level progress bar */}
          {sparksToNext !== null && (
            <View className="mt-4 w-full px-8">
              <View className="h-2 overflow-hidden rounded-full bg-card">
                <View
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${Math.min(levelProgress * 100, 100)}%` }}
                />
              </View>
              <Text className="mt-1 text-center text-xs text-muted">
                {sparksToNext} sparks to level {auraLevel + 1}
              </Text>
            </View>
          )}
        </View>

        {/* Rewards shop */}
        <RewardsShop />

        <View className="h-12" />
      </ScrollView>
    </SafeArea>
  );
}
