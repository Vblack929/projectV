// ─── Status Enums ────────────────────────────────────────────────────────────

export type TaskStatus =
  | "pending"
  | "active"
  | "completed"
  | "drifted"
  | "pivoted"
  | "archived";

export type MicroStepStatus = "pending" | "sparked" | "skipped";

export type RewardType = "palette" | "soundscape" | "glow";

export type EnergyPreference = "low" | "balanced" | "high";

export type RewardRarity = "common" | "rare" | "legendary";

export type BrainDumpInputType = "voice" | "text";

export type SOSUserChoice = "rest" | "tiny_task" | "dismissed";

// ─── Palette ─────────────────────────────────────────────────────────────────

export interface PaletteColors {
  background: string;
  card: string;
  text: string;
  muted: string;
  accent: string;
  accentMuted: string;
}

// ─── Asset Payloads ──────────────────────────────────────────────────────────

export interface SoundscapePayload {
  audioUrl: string;
  durationSeconds: number;
  loopable: boolean;
}

export interface GlowPayload {
  particleType: string;
  intensity: number;
  color: string;
  skiaShaderKey: string;
}

export type AssetPayload = PaletteColors | SoundscapePayload | GlowPayload;

// ─── Domain Models (mirror DB schema) ────────────────────────────────────────

export interface Profile {
  id: string;
  display_name: string;
  onboarding_completed: boolean;
  morning_sync_time: string;
  energy_preference: EnergyPreference;
  active_palette_id: string | null;
  active_soundscape_id: string | null;
  focus_energy: number;
  total_sparks: number;
  created_at: string;
  updated_at: string;
}

export interface Aura {
  id: string;
  user_id: string;
  aura_seed: number;
  base_hue: number;
  level: number;
  equipped_glow_ids: string[];
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  title: string;
  emoji: string | null;
  brain_dump_id: string | null;
  sort_order: number;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  project_id: string;
  title: string;
  status: TaskStatus;
  estimated_minutes: number | null;
  scheduled_date: string | null;
  scheduled_start: string | null;
  drift_detected_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface MicroStep {
  id: string;
  user_id: string;
  task_id: string;
  title: string;
  status: MicroStepStatus;
  estimated_minutes: number;
  focus_energy_reward: number;
  sort_order: number;
  sparked_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BrainDump {
  id: string;
  user_id: string;
  input_type: BrainDumpInputType;
  raw_text: string;
  audio_storage_path: string | null;
  ai_response_json: ParsedBrainDump | null;
  processed: boolean;
  created_at: string;
}

export interface FocusSession {
  id: string;
  user_id: string;
  task_id: string | null;
  started_at: string;
  ended_at: string | null;
  planned_minutes: number;
  actual_minutes: number | null;
  focus_energy_earned: number;
  check_in_count: number;
  completed: boolean;
  created_at: string;
}

export interface RewardCatalogItem {
  id: string;
  type: RewardType;
  name: string;
  description: string | null;
  cost: number;
  asset_payload: AssetPayload;
  rarity: RewardRarity;
  sort_order: number;
  created_at: string;
}

export interface UserReward {
  id: string;
  user_id: string;
  reward_id: string;
  unlocked_at: string;
  is_equipped: boolean;
}

export interface TimelineBlock {
  taskId: string;
  microStepIds: string[];
  startTime: string;
  endTime: string;
  suggestedPulseMinutes: number;
  label: string;
}

export interface DailyPlan {
  id: string;
  user_id: string;
  plan_date: string;
  timeline_json: TimelineBlock[];
  energy_level: EnergyPreference | null;
  ai_message: string | null;
  created_at: string;
}

export interface SOSEvent {
  id: string;
  user_id: string;
  triggered_at: string;
  tasks_collapsed: number;
  ai_suggestion: string | null;
  user_chose: SOSUserChoice | null;
  tiny_task_id: string | null;
}

// ─── AI Response Types ───────────────────────────────────────────────────────

export interface ParsedMicroStep {
  title: string;
  estimatedMinutes: number;
}

export interface ParsedTask {
  title: string;
  priority: number;
  microSteps: ParsedMicroStep[];
}

export interface ParsedProject {
  title: string;
  emoji: string;
  tasks: ParsedTask[];
}

export interface ParsedBrainDump {
  projects: ParsedProject[];
  unstructuredNotes: string;
}

export interface MorningSyncResponse {
  greeting: string;
  timelineBlocks: TimelineBlock[];
  totalEstimatedMinutes: number;
  encouragement: string;
}

export interface PivotSuggestion {
  taskId: string;
  options: string[];
  aiRecommendation: string;
}

export interface DriftResponse {
  message: string;
  suggestions: PivotSuggestion[];
}

export interface SOSResponse {
  validationMessage: string;
  suggestion: "rest" | "tiny_task";
  tinyTask: {
    microStepId: string;
    title: string;
    estimatedMinutes: number;
  } | null;
  tasksCollapsed: number;
}
