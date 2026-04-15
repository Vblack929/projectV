import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import type { Project, Task, MicroStep } from "../types";
import { useGameStore, generateFocusEnergyReward } from "./useGameStore";
import { generateId } from "../services/tasks";

interface TaskState {
  projects: Project[];
  tasks: Task[];
  microSteps: MicroStep[];

  addProject: (project: Project) => void;
  addTask: (task: Task) => void;
  addMicroSteps: (steps: MicroStep[]) => void;
  commitBrainDump: (data: {
    projects: Project[];
    tasks: Task[];
    microSteps: MicroStep[];
  }) => void;

  sparkMicroStep: (
    stepId: string
  ) => { feEarned: number; leveledUp: boolean; newLevel: number } | null;
  skipMicroStep: (stepId: string) => void;

  deleteProject: (projectId: string) => void;
  deleteTask: (taskId: string) => void;

  getProjectTasks: (projectId: string) => Task[];
  getTaskMicroSteps: (taskId: string) => MicroStep[];
  getTodayTasks: () => Task[];
  checkForDrift: () => void;
  addManualTask: (projectId: string, title: string) => Task;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      projects: [],
      tasks: [],
      microSteps: [],

      addProject: (project) =>
        set((s) => ({ projects: [...s.projects, project] })),

      addTask: (task) => set((s) => ({ tasks: [...s.tasks, task] })),

      addMicroSteps: (steps) =>
        set((s) => ({ microSteps: [...s.microSteps, ...steps] })),

      commitBrainDump: (data) =>
        set((s) => ({
          projects: [...s.projects, ...data.projects],
          tasks: [...s.tasks, ...data.tasks],
          microSteps: [...s.microSteps, ...data.microSteps],
        })),

      sparkMicroStep: (stepId) => {
        const { microSteps } = get();
        const step = microSteps.find((s) => s.id === stepId);
        if (!step || step.status !== "pending") return null;

        const now = new Date().toISOString();
        const feEarned = step.focus_energy_reward;

        set((s) => ({
          microSteps: s.microSteps.map((ms) =>
            ms.id === stepId
              ? { ...ms, status: "sparked" as const, sparked_at: now, updated_at: now }
              : ms
          ),
        }));

        const game = useGameStore.getState();
        game.addFocusEnergy(feEarned);
        const { leveledUp, newLevel } = game.incrementSparks();

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        const updatedSteps = get().microSteps;
        const siblingSteps = updatedSteps.filter(
          (ms) => ms.task_id === step.task_id
        );
        const allSparked = siblingSteps.every(
          (ms) => ms.status === "sparked" || ms.status === "skipped"
        );

        if (allSparked) {
          set((s) => ({
            tasks: s.tasks.map((t) =>
              t.id === step.task_id
                ? { ...t, status: "completed" as const, updated_at: now }
                : t
            ),
          }));
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }

        return { feEarned, leveledUp, newLevel };
      },

      skipMicroStep: (stepId) => {
        const now = new Date().toISOString();
        set((s) => ({
          microSteps: s.microSteps.map((ms) =>
            ms.id === stepId
              ? { ...ms, status: "skipped" as const, updated_at: now }
              : ms
          ),
        }));
      },

      deleteProject: (projectId) =>
        set((s) => {
          const taskIds = s.tasks
            .filter((t) => t.project_id === projectId)
            .map((t) => t.id);
          return {
            projects: s.projects.filter((p) => p.id !== projectId),
            tasks: s.tasks.filter((t) => t.project_id !== projectId),
            microSteps: s.microSteps.filter(
              (ms) => !taskIds.includes(ms.task_id)
            ),
          };
        }),

      deleteTask: (taskId) =>
        set((s) => ({
          tasks: s.tasks.filter((t) => t.id !== taskId),
          microSteps: s.microSteps.filter((ms) => ms.task_id !== taskId),
        })),

      getProjectTasks: (projectId) =>
        get().tasks.filter((t) => t.project_id === projectId),

      getTaskMicroSteps: (taskId) =>
        get().microSteps.filter((ms) => ms.task_id === taskId),

      getTodayTasks: () => {
        const today = new Date().toISOString().slice(0, 10);
        return get().tasks.filter(
          (t) =>
            t.scheduled_date === today &&
            t.status !== "completed" &&
            t.status !== "archived"
        );
      },

      checkForDrift: () => {
        const today = new Date().toISOString().slice(0, 10);
        const now = new Date().toISOString();
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (
              t.status === "active" &&
              t.scheduled_date &&
              t.scheduled_date < today
            ) {
              return {
                ...t,
                status: "drifted" as const,
                drift_detected_at: now,
                updated_at: now,
              };
            }
            return t;
          }),
        }));
      },

      addManualTask: (projectId, title) => {
        const now = new Date().toISOString();
        const taskId = generateId();
        const microStep: MicroStep = {
          id: generateId(),
          user_id: "local",
          task_id: taskId,
          title,
          status: "pending",
          estimated_minutes: 10,
          focus_energy_reward: generateFocusEnergyReward(),
          sort_order: 0,
          sparked_at: null,
          created_at: now,
          updated_at: now,
        };

        const task: Task = {
          id: taskId,
          user_id: "local",
          project_id: projectId,
          title,
          status: "pending",
          estimated_minutes: 10,
          scheduled_date: null,
          scheduled_start: null,
          drift_detected_at: null,
          sort_order: get().tasks.filter((t) => t.project_id === projectId).length,
          created_at: now,
          updated_at: now,
        };

        set((s) => ({
          tasks: [...s.tasks, task],
          microSteps: [...s.microSteps, microStep],
        }));

        return task;
      },
    }),
    {
      name: "aura-task-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        projects: state.projects,
        tasks: state.tasks,
        microSteps: state.microSteps,
      }),
    }
  )
);
