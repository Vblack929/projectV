import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  Modal,
} from "react-native";
import { Button } from "../ui/Button";
import type { ParsedBrainDump, ParsedProject, ParsedTask } from "../../types";

interface ParsePreviewProps {
  parsed: ParsedBrainDump;
  visible: boolean;
  onConfirm: (edited: ParsedBrainDump) => void;
  onCancel: () => void;
}

export function ParsePreview({
  parsed,
  visible,
  onConfirm,
  onCancel,
}: ParsePreviewProps) {
  const [projects, setProjects] = useState<ParsedProject[]>(parsed.projects);

  const updateProjectTitle = (pi: number, title: string) => {
    setProjects((prev) =>
      prev.map((p, i) => (i === pi ? { ...p, title } : p))
    );
  };

  const updateTaskTitle = (pi: number, ti: number, title: string) => {
    setProjects((prev) =>
      prev.map((p, i) =>
        i === pi
          ? {
              ...p,
              tasks: p.tasks.map((t, j) =>
                j === ti ? { ...t, title, microSteps: [{ ...t.microSteps[0], title }] } : t
              ),
            }
          : p
      )
    );
  };

  const deleteTask = (pi: number, ti: number) => {
    setProjects((prev) =>
      prev
        .map((p, i) =>
          i === pi
            ? { ...p, tasks: p.tasks.filter((_, j) => j !== ti) }
            : p
        )
        .filter((p) => p.tasks.length > 0)
    );
  };

  const deleteProject = (pi: number) => {
    setProjects((prev) => prev.filter((_, i) => i !== pi));
  };

  const handleConfirm = () => {
    onConfirm({
      projects: projects.filter((p) => p.tasks.length > 0),
      unstructuredNotes: parsed.unstructuredNotes,
    });
  };

  const totalTasks = projects.reduce((sum, p) => sum + p.tasks.length, 0);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-background/95 pt-16">
        <View className="flex-1 px-5">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-2xl font-bold text-text">Preview</Text>
              <Text className="mt-1 text-sm text-muted">
                {projects.length} project{projects.length !== 1 ? "s" : ""},{" "}
                {totalTasks} task{totalTasks !== 1 ? "s" : ""}
              </Text>
            </View>
            <Pressable onPress={onCancel} hitSlop={12}>
              <Text className="text-base text-muted">Cancel</Text>
            </Pressable>
          </View>

          <ScrollView className="mt-6 flex-1" showsVerticalScrollIndicator={false}>
            {projects.map((project, pi) => (
              <View key={pi} className="mb-6">
                <View className="flex-row items-center gap-2">
                  <Text className="text-lg">{project.emoji}</Text>
                  <TextInput
                    value={project.title}
                    onChangeText={(t) => updateProjectTitle(pi, t)}
                    className="flex-1 text-lg font-semibold text-text"
                    placeholderTextColor="#71717A"
                  />
                  <Pressable onPress={() => deleteProject(pi)} hitSlop={8}>
                    <Text className="text-sm text-muted">Remove</Text>
                  </Pressable>
                </View>

                {project.tasks.map((task, ti) => (
                  <View
                    key={ti}
                    className="ml-6 mt-3 flex-row items-center rounded-xl bg-card px-4 py-3"
                  >
                    <View className="mr-3 h-2 w-2 rounded-full bg-accent" />
                    <TextInput
                      value={task.title}
                      onChangeText={(t) => updateTaskTitle(pi, ti, t)}
                      className="flex-1 text-base text-text"
                      placeholderTextColor="#71717A"
                    />
                    <Pressable onPress={() => deleteTask(pi, ti)} hitSlop={8}>
                      <Text className="ml-2 text-xs text-muted">✕</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            ))}

            {projects.length === 0 && (
              <View className="items-center py-12">
                <Text className="text-base text-muted">
                  All items removed. Cancel to go back.
                </Text>
              </View>
            )}
            <View className="h-8" />
          </ScrollView>

          <View className="mb-6 gap-3">
            <Button
              title={`Save ${totalTasks} task${totalTasks !== 1 ? "s" : ""}`}
              onPress={handleConfirm}
              disabled={totalTasks === 0}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
