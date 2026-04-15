import { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { MicroStepRow } from "./MicroStepRow";
import type { Task, MicroStep } from "../../types";

interface TaskCardProps {
  task: Task;
  microSteps: MicroStep[];
  onSpark: (stepId: string) => { feEarned: number } | null;
}

export function TaskCard({ task, microSteps, onSpark }: TaskCardProps) {
  const [expanded, setExpanded] = useState(task.status !== "completed");

  const completedSteps = microSteps.filter(
    (ms) => ms.status === "sparked" || ms.status === "skipped"
  ).length;
  const totalSteps = microSteps.length;
  const progress = totalSteps > 0 ? completedSteps / totalSteps : 0;

  const isDrifted = task.status === "drifted";
  const isCompleted = task.status === "completed";

  return (
    <View
      className={`mb-3 overflow-hidden rounded-2xl ${
        isDrifted ? "bg-card/60" : "bg-card"
      }`}
    >
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        className="flex-row items-center px-4 py-3"
      >
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <Text
              className={`text-base font-semibold ${
                isCompleted
                  ? "text-muted line-through"
                  : isDrifted
                    ? "text-muted"
                    : "text-text"
              }`}
            >
              {task.title}
            </Text>
            {isDrifted && (
              <View className="rounded-md bg-accent/15 px-2 py-0.5">
                <Text className="text-xs text-accent">Drifted</Text>
              </View>
            )}
          </View>
          <View className="mt-1.5 flex-row items-center gap-2">
            <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted/20">
              <View
                className="h-full rounded-full bg-accent"
                style={{ width: `${progress * 100}%` }}
              />
            </View>
            <Text className="text-xs text-muted">
              {completedSteps}/{totalSteps}
            </Text>
          </View>
        </View>
        <Text className="ml-3 text-sm text-muted">
          {expanded ? "▾" : "▸"}
        </Text>
      </Pressable>

      {expanded && (
        <View className="border-t border-muted/10">
          {microSteps.map((step) => (
            <MicroStepRow key={step.id} step={step} onSpark={onSpark} />
          ))}
        </View>
      )}
    </View>
  );
}
