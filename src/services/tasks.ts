import { generateFocusEnergyReward } from "../store/useGameStore";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import type {
  Project,
  Task,
  MicroStep,
  ParsedBrainDump,
  ParsedProject,
} from "../types";

let idCounter = 0;

export function generateId(): string {
  idCounter += 1;
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${random}-${idCounter}`;
}

/**
 * Local brain dump parser. Splits raw text into structured
 * projects/tasks/micro-steps without AI.
 */
export function parseBrainDumpLocal(rawText: string): ParsedBrainDump {
  const lines = rawText
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return { projects: [], unstructuredNotes: "" };
  }

  const projects: ParsedProject[] = [];
  let currentProject: ParsedProject | null = null;
  const unstructuredLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith("#")) {
      const title = line.replace(/^#+\s*/, "");
      if (title) {
        currentProject = { title, emoji: "📋", tasks: [] };
        projects.push(currentProject);
      }
      continue;
    }

    const cleanLine = line.replace(/^[-*•]\s*/, "");
    if (!cleanLine) continue;

    if (!currentProject) {
      currentProject = { title: "Brain Dump", emoji: "🧠", tasks: [] };
      projects.push(currentProject);
    }

    currentProject.tasks.push({
      title: cleanLine,
      priority: currentProject.tasks.length + 1,
      microSteps: [
        {
          title: cleanLine,
          estimatedMinutes: 10,
        },
      ],
    });
  }

  if (projects.length === 0 && unstructuredLines.length > 0) {
    return {
      projects: [],
      unstructuredNotes: unstructuredLines.join("\n"),
    };
  }

  return { projects, unstructuredNotes: unstructuredLines.join("\n") };
}

export function materializeBrainDump(
  parsed: ParsedBrainDump,
  userId: string
): {
  projects: Project[];
  tasks: Task[];
  microSteps: MicroStep[];
} {
  const now = new Date().toISOString();
  const projects: Project[] = [];
  const tasks: Task[] = [];
  const microSteps: MicroStep[] = [];

  for (let pi = 0; pi < parsed.projects.length; pi++) {
    const pp = parsed.projects[pi];
    const projectId = generateId();
    projects.push({
      id: projectId,
      user_id: userId,
      title: pp.title,
      emoji: pp.emoji || null,
      brain_dump_id: null,
      sort_order: pi,
      is_archived: false,
      created_at: now,
      updated_at: now,
    });

    for (let ti = 0; ti < pp.tasks.length; ti++) {
      const pt = pp.tasks[ti];
      const taskId = generateId();
      const taskMicroSteps: MicroStep[] = [];

      for (let mi = 0; mi < pt.microSteps.length; mi++) {
        const pm = pt.microSteps[mi];
        taskMicroSteps.push({
          id: generateId(),
          user_id: userId,
          task_id: taskId,
          title: pm.title,
          status: "pending",
          estimated_minutes: pm.estimatedMinutes,
          focus_energy_reward: generateFocusEnergyReward(),
          sort_order: mi,
          sparked_at: null,
          created_at: now,
          updated_at: now,
        });
      }

      const totalMinutes = taskMicroSteps.reduce(
        (sum, ms) => sum + ms.estimated_minutes,
        0
      );

      tasks.push({
        id: taskId,
        user_id: userId,
        project_id: projectId,
        title: pt.title,
        status: "pending",
        estimated_minutes: totalMinutes,
        scheduled_date: null,
        scheduled_start: null,
        drift_detected_at: null,
        sort_order: ti,
        created_at: now,
        updated_at: now,
      });

      microSteps.push(...taskMicroSteps);
    }
  }

  return { projects, tasks, microSteps };
}

// ─── Supabase CRUD (guarded, falls back to no-op) ────────────────────────────

export async function syncProjectsToSupabase(
  projects: Project[]
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from("projects").upsert(projects);
  if (error) console.warn("syncProjects error:", error.message);
}

export async function syncTasksToSupabase(tasks: Task[]): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from("tasks").upsert(tasks);
  if (error) console.warn("syncTasks error:", error.message);
}

export async function syncMicroStepsToSupabase(
  steps: MicroStep[]
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from("micro_steps").upsert(steps);
  if (error) console.warn("syncMicroSteps error:", error.message);
}

export async function fetchAllTaskData(userId: string): Promise<{
  projects: Project[];
  tasks: Task[];
  microSteps: MicroStep[];
} | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  const [projectsRes, tasksRes, stepsRes] = await Promise.all([
    supabase.from("projects").select("*").eq("user_id", userId),
    supabase.from("tasks").select("*").eq("user_id", userId),
    supabase.from("micro_steps").select("*").eq("user_id", userId),
  ]);

  if (projectsRes.error || tasksRes.error || stepsRes.error) return null;

  return {
    projects: (projectsRes.data ?? []) as Project[],
    tasks: (tasksRes.data ?? []) as Task[],
    microSteps: (stepsRes.data ?? []) as MicroStep[],
  };
}
