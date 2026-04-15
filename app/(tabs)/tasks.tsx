import { useEffect, useCallback } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { SafeArea } from "../../src/components/ui/SafeArea";
import { ProjectSection } from "../../src/components/tasks/ProjectSection";
import { useTaskStore } from "../../src/store/useTaskStore";
import { useGameStore } from "../../src/store/useGameStore";

export default function TasksScreen() {
  const projects = useTaskStore((s) => s.projects);
  const tasks = useTaskStore((s) => s.tasks);
  const microSteps = useTaskStore((s) => s.microSteps);
  const sparkMicroStep = useTaskStore((s) => s.sparkMicroStep);
  const checkForDrift = useTaskStore((s) => s.checkForDrift);
  const focusEnergy = useGameStore((s) => s.focusEnergy);
  const auraLevel = useGameStore((s) => s.auraLevel);

  useEffect(() => {
    checkForDrift();
  }, [checkForDrift]);

  const handleSpark = useCallback(
    (stepId: string) => {
      return sparkMicroStep(stepId);
    },
    [sparkMicroStep]
  );

  const activeProjects = projects.filter((p) => !p.is_archived);
  const isEmpty = activeProjects.length === 0;

  return (
    <SafeArea>
      <View className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-5 pt-4 pb-2">
          <Text className="text-2xl font-bold tracking-tight text-text">
            Tasks
          </Text>
          <View className="flex-row items-center gap-3">
            <View className="flex-row items-center gap-1.5 rounded-full bg-card px-3 py-1.5">
              <Text className="text-xs text-muted">Lv</Text>
              <Text className="text-sm font-bold text-accent">{auraLevel}</Text>
            </View>
            <View className="flex-row items-center gap-1.5 rounded-full bg-card px-3 py-1.5">
              <Text className="text-sm font-bold text-accent">{focusEnergy}</Text>
              <Text className="text-xs text-muted">FE</Text>
            </View>
          </View>
        </View>

        {isEmpty ? (
          <View className="flex-1 items-center justify-center px-8">
            <Text className="text-5xl">🧠</Text>
            <Text className="mt-4 text-center text-xl font-semibold text-text">
              Nothing here yet
            </Text>
            <Text className="mt-2 text-center text-base leading-6 text-muted">
              Head to Brain Dump and pour out your thoughts. Aura will help you
              turn them into tasks.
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
        ) : (
          <ScrollView className="flex-1 pt-2" showsVerticalScrollIndicator={false}>
            {activeProjects.map((project) => (
              <ProjectSection
                key={project.id}
                project={project}
                tasks={tasks.filter((t) => t.project_id === project.id)}
                microSteps={microSteps}
                onSpark={handleSpark}
              />
            ))}
            <View className="h-8" />
          </ScrollView>
        )}
      </View>
    </SafeArea>
  );
}
