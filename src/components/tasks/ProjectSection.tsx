import { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { TaskCard } from "./TaskCard";
import type { Project, Task, MicroStep } from "../../types";

interface ProjectSectionProps {
  project: Project;
  tasks: Task[];
  microSteps: MicroStep[];
  onSpark: (stepId: string) => { feEarned: number } | null;
}

export function ProjectSection({
  project,
  tasks,
  microSteps,
  onSpark,
}: ProjectSectionProps) {
  const [collapsed, setCollapsed] = useState(false);

  const activeTasks = tasks.filter((t) => t.status !== "archived");
  if (activeTasks.length === 0) return null;

  const completedCount = activeTasks.filter(
    (t) => t.status === "completed"
  ).length;

  return (
    <View className="mb-6">
      <Pressable
        onPress={() => setCollapsed((v) => !v)}
        className="mb-3 flex-row items-center gap-2 px-5"
      >
        <Text className="text-lg">{project.emoji ?? "📋"}</Text>
        <Text className="flex-1 text-lg font-bold text-text">
          {project.title}
        </Text>
        <Text className="text-sm text-muted">
          {completedCount}/{activeTasks.length} done {collapsed ? "▸" : "▾"}
        </Text>
      </Pressable>

      {!collapsed && (
        <View className="px-5">
          {activeTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              microSteps={microSteps.filter((ms) => ms.task_id === task.id)}
              onSpark={onSpark}
            />
          ))}
        </View>
      )}
    </View>
  );
}
