# Project Aura — Architecture Plan

> **Purpose:** This document is the strict blueprint for Project Aura, an AI-powered productivity app designed as an Executive Function prosthetic for the ADHD brain. Every screen, service, table, and variable name in the codebase must trace back to a decision made here.

---

## Table of Contents

1. [Tech Stack Recommendation](#1-tech-stack-recommendation)
2. [Proposed Nomenclature & Taxonomy](#2-proposed-nomenclature--taxonomy)
3. [Database Schema](#3-database-schema)
4. [AI Flow Architecture](#4-ai-flow-architecture)
5. [Phased Development Roadmap](#5-phased-development-roadmap)

---

## 1. Tech Stack Recommendation

### 1.1 Locked-In Stack (Already Scaffolded)

| Layer | Technology | Version | Notes |
|---|---|---|---|
| Framework | Expo SDK | 55 | Managed workflow |
| Routing | Expo Router | 55 | File-based routing in `app/` |
| UI Runtime | React Native | 0.83.2 | New Architecture ready |
| React | React | 19.2 | |
| Styling | NativeWind v4 + TailwindCSS 3 | 4.2 / 3.4 | Utility-first, dark-first theme |
| State Mgmt | Zustand | 5.x | Lightweight, slice-based stores |
| Animations | React Native Reanimated | 4.x | Worklet-driven, 60fps UI thread |
| Backend | Supabase | 2.x JS client | Auth, Postgres, Edge Functions, Storage, Realtime |
| Secure Storage | expo-secure-store | 55.x | Persists Supabase auth tokens |

### 1.2 Required Additional Packages

| Package | Purpose |
|---|---|
| `expo-av` | Voice memo recording (Brain Dump) and ambient Soundscape playback |
| `expo-haptics` | Haptic feedback on Spark (task completion) and reward events |
| `expo-notifications` | Morning Sync push notification, Pulse check-ins |
| `expo-image` | High-performance image rendering for reward assets |
| `@shopify/react-native-skia` | GPU-accelerated Aura orb rendering, particle effects (Glows) |
| `react-native-svg` | Vector icons, progress rings, UI embellishments |
| `expo-linear-gradient` | Gradient backgrounds for mood-responsive UI states |
| `zustand/middleware` | `persist` middleware for offline-first local state via AsyncStorage |
| `@react-native-async-storage/async-storage` | Zustand persistence target for non-sensitive data |

### 1.3 AI / LLM Integration Layer

All AI calls are routed through **Supabase Edge Functions** (Deno runtime). This keeps API keys strictly server-side and gives us a single gateway for prompt versioning, rate-limiting, and logging.

| Service | Provider | Model | Role |
|---|---|---|---|
| Voice Transcription | OpenAI | Whisper `whisper-1` | Converts voice memos to text |
| Text Parsing & Scheduling | OpenAI | GPT-4o | Parses Brain Dumps into structured JSON (projects, tasks, micro-steps) |
| Forgiveness Engine | OpenAI | GPT-4o | Generates empathetic Pivot suggestions for Drifted tasks |
| Morning Sync Planner | OpenAI | GPT-4o | Produces a realistic daily timeline from pending tasks |
| SOS Triage | OpenAI | GPT-4o | Selects one tiny task and generates a calming message |

**Edge Function inventory:**

| Function Name | Trigger | Input | Output |
|---|---|---|---|
| `transcribe-voice` | Client POST | Audio blob (m4a) from Supabase Storage URL | `{ transcript: string }` |
| `parse-brain-dump` | Client POST | `{ rawText: string, userId: string }` | `ParsedBrainDump` JSON (see Section 4) |
| `generate-morning-sync` | Supabase CRON (08:00 local) + Client POST | `{ userId: string, energyLevel?: string }` | `DailyPlan` JSON |
| `handle-drift` | Client POST | `{ userId: string, driftedTaskIds: string[] }` | `PivotSuggestion` JSON |
| `handle-sos` | Client POST | `{ userId: string }` | `SOSResponse` JSON |

### 1.4 Project Directory Structure

```
ProjectAura/
├── app/                          # Expo Router file-based routes
│   ├── _layout.tsx               # Root layout (Stack navigator)
│   ├── index.tsx                  # Entry redirect
│   ├── (auth)/                   # Auth route group
│   │   ├── sign-in.tsx
│   │   └── onboarding.tsx
│   ├── (tabs)/                   # Main tab navigator group
│   │   ├── _layout.tsx           # Tab bar layout
│   │   ├── home.tsx              # Dashboard / Morning Sync
│   │   ├── dump.tsx              # Brain Dump input screen
│   │   ├── tasks.tsx             # Task list / project view
│   │   └── aura.tsx              # Aura companion & rewards shop
│   ├── pulse.tsx                 # Body Doubling focus session (modal)
│   └── sos.tsx                   # SOS Protocol screen (modal)
├── src/
│   ├── components/               # Shared UI components
│   │   ├── aura/                 # Aura orb, particle effects
│   │   ├── tasks/                # Task cards, micro-step lists
│   │   ├── dump/                 # Voice recorder, text input
│   │   ├── rewards/              # Shop items, unlock animations
│   │   └── ui/                   # Buttons, modals, typography
│   ├── hooks/                    # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useBrainDump.ts
│   │   ├── usePulse.ts
│   │   └── useMorningSync.ts
│   ├── store/                    # Zustand stores (one file per slice)
│   │   ├── useAuthStore.ts
│   │   ├── useGameStore.ts       # Focus Energy, rewards state
│   │   ├── useTaskStore.ts
│   │   ├── useAuraStore.ts
│   │   └── useUIStore.ts         # Active palette, SOS state, UI mode
│   ├── services/                 # API call wrappers
│   │   ├── ai.ts                 # Edge Function callers
│   │   ├── tasks.ts              # Supabase CRUD for tasks/projects
│   │   └── rewards.ts            # Supabase CRUD for rewards/unlocks
│   ├── lib/
│   │   ├── supabase.ts           # Supabase client (exists)
│   │   └── notifications.ts     # Push notification setup
│   └── constants/
│       ├── theme.ts              # Palette definitions, color tokens
│       ├── sounds.ts             # Soundscape asset references
│       └── prompts.ts            # AI prompt template strings (client-side reference copies)
├── supabase/
│   ├── functions/                # Edge Functions (Deno)
│   │   ├── transcribe-voice/
│   │   ├── parse-brain-dump/
│   │   ├── generate-morning-sync/
│   │   ├── handle-drift/
│   │   └── handle-sos/
│   └── migrations/               # SQL migration files
├── assets/                       # Static assets (icons, splash, sounds)
├── ARCHITECTURE_PLAN.md          # This file
├── tailwind.config.js
├── app.json
└── package.json
```

---

## 2. Proposed Nomenclature & Taxonomy

Consistency across codebase, database, UI copy, and team communication. Every concept has exactly one canonical name.

### 2.1 Core Dictionary

| Product Term | Code Identifier | DB Column Prefix | Description |
|---|---|---|---|
| **Aura** | `aura` | `aura_` | The user's AI companion — a procedurally animated orb. Each user has exactly one. |
| **Focus Energy (FE)** | `focusEnergy` | `focus_energy` | The sole gamification currency. Earned by completing Micro-Steps and Pulses. Spent in the Rewards Shop. |
| **Brain Dump** | `brainDump` | `brain_dump_` | A multi-modal input session where the user offloads chaotic thoughts via voice or text. |
| **Project** | `project` | `project_` | A high-level grouping of related Tasks, generated by AI parsing of a Brain Dump. |
| **Task** | `task` | `task_` | A discrete unit of work within a Project. Contains one or more Micro-Steps. |
| **Micro-Step** | `microStep` | `micro_step_` | The smallest actionable unit. Designed to take 2-15 minutes. The atom of productivity. |
| **Spark** | `spark` | `spark_` | The event of completing a Micro-Step. Triggers haptic feedback and FE reward. |
| **Pulse** | `pulse` | `pulse_` | A Body Doubling focus session. Timed, distraction-free mode with periodic AI check-ins. |
| **Drift** | `drift` | `drift_` | A task that has passed its suggested timeframe without completion. Replaces "overdue" — no shame. |
| **Pivot** | `pivot` | `pivot_` | The Forgiveness Engine's action: rescheduling or archiving a Drifted task with the user's consent. |
| **Morning Sync** | `morningSync` | `morning_sync_` | The daily planning ritual. Triggered by an 08:00 push notification. Produces a DailyPlan. |
| **SOS Mode** | `sosMode` | `sos_` | The overwhelmed protocol. Collapses the day, dims UI, suggests one tiny task or rest. |
| **Glow** | `glow` | — | A particle effect or visual flourish unlocked for the Aura via the Rewards Shop. Stored as a reward of type `glow`. |
| **Palette** | `palette` | — | A UI color theme unlocked via the Rewards Shop. Stored as a reward of type `palette`. |
| **Soundscape** | `soundscape` | — | An ambient audio track unlocked via the Rewards Shop. Stored as a reward of type `soundscape`. |

### 2.2 Status Enums

**Task Status** (`task_status`):

| Value | Meaning |
|---|---|
| `pending` | Created but not started |
| `active` | Currently in progress or scheduled for today |
| `completed` | All Micro-Steps sparked |
| `drifted` | Passed suggested time without completion (never "overdue") |
| `pivoted` | User chose to reschedule or archive via Forgiveness Engine |
| `archived` | Manually removed by user or swept by SOS |

**Micro-Step Status** (`micro_step_status`):

| Value | Meaning |
|---|---|
| `pending` | Not yet started |
| `sparked` | Completed (a Spark occurred) |
| `skipped` | User or AI decided to skip |

**Reward Type** (`reward_type`):

| Value | Meaning |
|---|---|
| `palette` | UI color theme |
| `soundscape` | Ambient audio track |
| `glow` | Aura particle effect |

### 2.3 Naming Conventions

| Context | Convention | Example |
|---|---|---|
| Zustand stores | `use[Domain]Store` | `useGameStore`, `useTaskStore` |
| React hooks | `use[Feature]` | `useBrainDump`, `usePulse` |
| Edge Functions | `kebab-case` directory | `parse-brain-dump/` |
| DB tables | `snake_case`, plural | `micro_steps`, `focus_sessions` |
| DB columns | `snake_case` | `focus_energy_earned`, `created_at` |
| TS types/interfaces | `PascalCase` | `MicroStep`, `BrainDumpResult` |
| Component files | `PascalCase.tsx` | `AuraOrb.tsx`, `TaskCard.tsx` |
| Service files | `camelCase.ts` | `ai.ts`, `rewards.ts` |
| Constants | `SCREAMING_SNAKE_CASE` for values, `camelCase` for objects | `MAX_PULSE_MINUTES`, `defaultPalette` |

---

## 3. Database Schema

All tables live in Supabase (PostgreSQL). Every table includes `id` (UUID, PK, default `gen_random_uuid()`), `created_at` (timestamptz, default `now()`), and `updated_at` (timestamptz, auto-managed by trigger). Row Level Security (RLS) is enabled on all tables; policies restrict all access to `auth.uid() = user_id`.

### 3.1 `profiles`

Extends Supabase Auth. Created via a trigger on `auth.users` insert.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK, references `auth.users(id)` | Same as auth user ID |
| `display_name` | `text` | not null | User's chosen name |
| `onboarding_completed` | `boolean` | default `false` | Has the user finished onboarding? |
| `morning_sync_time` | `time` | default `'08:00'` | Preferred Morning Sync notification time |
| `energy_preference` | `text` | default `'balanced'` | `'low'`, `'balanced'`, `'high'` — affects AI scheduling density |
| `active_palette_id` | `uuid` | nullable, FK `rewards_catalog(id)` | Currently equipped Palette |
| `active_soundscape_id` | `uuid` | nullable, FK `rewards_catalog(id)` | Currently equipped Soundscape |
| `focus_energy` | `integer` | default `0`, check `>= 0` | Current FE balance |
| `total_sparks` | `integer` | default `0` | Lifetime Micro-Steps completed |
| `created_at` | `timestamptz` | default `now()` | |
| `updated_at` | `timestamptz` | auto | |

### 3.2 `auras`

One-to-one with `profiles`. Created during onboarding.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | unique, FK `profiles(id)` on delete cascade | |
| `aura_seed` | `integer` | not null | Random seed for procedural orb generation |
| `base_hue` | `integer` | not null, check `0-360` | HSL hue chosen during onboarding |
| `level` | `integer` | default `1` | Cosmetic level, increments with total_sparks milestones |
| `equipped_glow_ids` | `uuid[]` | default `'{}'` | Array of equipped Glow reward IDs |
| `created_at` | `timestamptz` | default `now()` | |
| `updated_at` | `timestamptz` | auto | |

### 3.3 `projects`

High-level groupings. Typically auto-generated by AI parsing but can be manually created.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK `profiles(id)` on delete cascade | |
| `title` | `text` | not null | AI-generated or user-edited title |
| `emoji` | `text` | nullable | Optional emoji icon for quick visual scan |
| `brain_dump_id` | `uuid` | nullable, FK `brain_dumps(id)` | Source Brain Dump, null if manually created |
| `sort_order` | `integer` | default `0` | User-customizable ordering |
| `is_archived` | `boolean` | default `false` | |
| `created_at` | `timestamptz` | default `now()` | |
| `updated_at` | `timestamptz` | auto | |

### 3.4 `tasks`

Individual tasks within a Project. A Task contains one or more Micro-Steps.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK `profiles(id)` on delete cascade | |
| `project_id` | `uuid` | FK `projects(id)` on delete cascade | |
| `title` | `text` | not null | |
| `status` | `text` | not null, default `'pending'` | One of: `pending`, `active`, `completed`, `drifted`, `pivoted`, `archived` |
| `estimated_minutes` | `integer` | nullable | Sum of Micro-Step estimates |
| `scheduled_date` | `date` | nullable | Date this task is planned for |
| `scheduled_start` | `timestamptz` | nullable | Specific slot in daily timeline |
| `drift_detected_at` | `timestamptz` | nullable | When the task entered Drift status |
| `sort_order` | `integer` | default `0` | |
| `created_at` | `timestamptz` | default `now()` | |
| `updated_at` | `timestamptz` | auto | |

### 3.5 `micro_steps`

The atomic unit. Designed to be completable in 2-15 minutes.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK `profiles(id)` on delete cascade | |
| `task_id` | `uuid` | FK `tasks(id)` on delete cascade | |
| `title` | `text` | not null | Short, verb-first action phrase |
| `status` | `text` | not null, default `'pending'` | `pending`, `sparked`, `skipped` |
| `estimated_minutes` | `integer` | not null, default `5` | AI-estimated duration |
| `focus_energy_reward` | `integer` | not null, default `0` | FE awarded on Spark (set by variable ratio logic) |
| `sort_order` | `integer` | default `0` | |
| `sparked_at` | `timestamptz` | nullable | When the Spark occurred |
| `created_at` | `timestamptz` | default `now()` | |
| `updated_at` | `timestamptz` | auto | |

### 3.6 `brain_dumps`

Raw input log. Preserves the original chaotic input alongside the AI-structured result.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK `profiles(id)` on delete cascade | |
| `input_type` | `text` | not null | `'voice'` or `'text'` |
| `raw_text` | `text` | not null | Original text or Whisper transcription |
| `audio_storage_path` | `text` | nullable | Supabase Storage path to the audio file, if voice |
| `ai_response_json` | `jsonb` | nullable | Full structured JSON returned by `parse-brain-dump` |
| `processed` | `boolean` | default `false` | Has the AI response been committed to tasks tables? |
| `created_at` | `timestamptz` | default `now()` | |

### 3.7 `focus_sessions`

Records each Pulse (Body Doubling) session.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK `profiles(id)` on delete cascade | |
| `task_id` | `uuid` | nullable, FK `tasks(id)` | Task being worked on, if any |
| `started_at` | `timestamptz` | not null | |
| `ended_at` | `timestamptz` | nullable | Null if session is active |
| `planned_minutes` | `integer` | not null | Duration the user committed to |
| `actual_minutes` | `integer` | nullable | Computed on end |
| `focus_energy_earned` | `integer` | default `0` | FE awarded for the session |
| `check_in_count` | `integer` | default `0` | Number of AI check-ins sent |
| `completed` | `boolean` | default `false` | Did the user finish the full planned duration? |
| `created_at` | `timestamptz` | default `now()` | |

### 3.8 `rewards_catalog`

Master list of all unlockable items. Seeded once and expanded over time.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `type` | `text` | not null | `'palette'`, `'soundscape'`, `'glow'` |
| `name` | `text` | not null | Display name (e.g., "Midnight Aurora") |
| `description` | `text` | nullable | Flavor text |
| `cost` | `integer` | not null | FE cost to unlock |
| `asset_payload` | `jsonb` | not null | Type-specific data (see 3.8.1) |
| `rarity` | `text` | default `'common'` | `'common'`, `'rare'`, `'legendary'` |
| `sort_order` | `integer` | default `0` | |
| `created_at` | `timestamptz` | default `now()` | |

#### 3.8.1 `asset_payload` shape by type

**Palette:**
```json
{
  "background": "#0A0A0A",
  "card": "#121212",
  "text": "#F4F4F5",
  "muted": "#A1A1AA",
  "accent": "#8B5CF6",
  "accentMuted": "#6D28D9"
}
```

**Soundscape:**
```json
{
  "audioUrl": "soundscapes/rain-on-leaves.mp3",
  "durationSeconds": 3600,
  "loopable": true
}
```

**Glow:**
```json
{
  "particleType": "firefly",
  "intensity": 0.8,
  "color": "#FDE68A",
  "skiaShaderKey": "firefly_v1"
}
```

### 3.9 `user_rewards`

Junction table tracking which rewards each user has unlocked and/or equipped.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK `profiles(id)` on delete cascade | |
| `reward_id` | `uuid` | FK `rewards_catalog(id)` | |
| `unlocked_at` | `timestamptz` | default `now()` | |
| `is_equipped` | `boolean` | default `false` | Currently active? |
| unique | | `(user_id, reward_id)` | Prevents double-unlock |

### 3.10 `daily_plans`

Generated by the Morning Sync flow each day.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK `profiles(id)` on delete cascade | |
| `plan_date` | `date` | not null | |
| `timeline_json` | `jsonb` | not null | Ordered array of `{ taskId, microStepIds, startTime, endTime }` |
| `energy_level` | `text` | nullable | User's self-reported energy for the day |
| `ai_message` | `text` | nullable | Motivational message from the AI |
| `created_at` | `timestamptz` | default `now()` | |
| unique | | `(user_id, plan_date)` | One plan per user per day |

### 3.11 `sos_events`

Logs every SOS trigger for pattern analysis and empathetic AI responses.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `user_id` | `uuid` | FK `profiles(id)` on delete cascade | |
| `triggered_at` | `timestamptz` | default `now()` | |
| `tasks_collapsed` | `integer` | not null | Number of tasks swept away |
| `ai_suggestion` | `text` | nullable | What the AI suggested (rest or tiny task) |
| `user_chose` | `text` | nullable | `'rest'`, `'tiny_task'`, `'dismissed'` |
| `tiny_task_id` | `uuid` | nullable, FK `micro_steps(id)` | If they picked a tiny task |

### 3.12 Entity-Relationship Overview

```
profiles 1──1 auras
profiles 1──N projects
profiles 1──N brain_dumps
profiles 1──N focus_sessions
profiles 1──N daily_plans
profiles 1──N sos_events
profiles N──M rewards_catalog  (via user_rewards)

projects 1──N tasks
tasks    1──N micro_steps

brain_dumps ──> projects  (source linkage)
focus_sessions ──> tasks  (optional association)
```

---

## 4. AI Flow Architecture

### 4.1 High-Level Data Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        CLIENT (React Native)                            │
│                                                                         │
│  ┌──────────┐    ┌───────────┐    ┌──────────────────┐                  │
│  │ Voice    │───>│ expo-av   │───>│ Upload to        │                  │
│  │ Memo     │    │ Recording │    │ Supabase Storage │                  │
│  └──────────┘    └───────────┘    └────────┬─────────┘                  │
│                                            │                            │
│  ┌──────────┐                              │                            │
│  │ Text     │──────────────────────────┐   │                            │
│  │ Input    │                          │   │                            │
│  └──────────┘                          │   │                            │
└────────────────────────────────────────┼───┼────────────────────────────┘
                                         │   │
                                         ▼   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    SUPABASE EDGE FUNCTIONS (Deno)                       │
│                                                                        │
│  ┌─────────────────┐     ┌────────────────────┐                        │
│  │ transcribe-voice│────>│ parse-brain-dump   │                        │
│  │ (Whisper API)   │     │ (GPT-4o)           │                        │
│  └─────────────────┘     └────────┬───────────┘                        │
│                                   │                                    │
│                                   ▼                                    │
│                          ParsedBrainDump JSON                          │
│                                   │                                    │
└───────────────────────────────────┼────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                      SUPABASE POSTGRES                                 │
│                                                                        │
│  brain_dumps ──> projects ──> tasks ──> micro_steps                    │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Voice Transcription Flow

1. User presses the record button in the Brain Dump screen.
2. `expo-av` captures audio in M4A format to a temporary local file.
3. On stop, the client uploads the audio file to Supabase Storage bucket `brain-dump-audio` at path `{userId}/{brainDumpId}.m4a`.
4. Client calls the `transcribe-voice` Edge Function with the storage path.
5. The Edge Function downloads the audio from Storage, forwards it to the OpenAI Whisper API (`whisper-1`), and returns `{ transcript: string }`.
6. Client receives the transcript and feeds it into the same parsing flow as text input.

### 4.3 Brain Dump Parsing — Prompt Engineering

The `parse-brain-dump` Edge Function sends a structured prompt to GPT-4o with `response_format: { type: "json_object" }` to guarantee valid JSON output.

**System Prompt (condensed):**

```
You are Aura, an executive function assistant for people with ADHD.
The user has given you a raw, unstructured brain dump. Your job:

1. Identify distinct projects (logical groupings of related work).
2. Within each project, identify individual tasks.
3. Break each task into micro-steps (2-15 min each, verb-first phrasing).
4. Estimate minutes for each micro-step.
5. Suggest a scheduling priority (1 = most urgent) for each task.

Respond ONLY with JSON matching this exact schema:

{
  "projects": [
    {
      "title": "string",
      "emoji": "string (single emoji)",
      "tasks": [
        {
          "title": "string",
          "priority": "number (1-5)",
          "microSteps": [
            {
              "title": "string (verb-first, e.g. 'Draft the intro paragraph')",
              "estimatedMinutes": "number (2-15)"
            }
          ]
        }
      ]
    }
  ],
  "unstructuredNotes": "string (anything that didn't fit into a project)"
}

Rules:
- If the input is vague, infer reasonable structure. Do not ask questions.
- Keep micro-step titles under 60 characters.
- Micro-steps should be completable independently when possible.
- Never use shaming language. Frame everything positively.
- If the input mentions deadlines, include them. If not, do not invent any.
```

**User Prompt:**
```
Here is my brain dump:

"""
{rawText}
"""
```

### 4.4 `ParsedBrainDump` TypeScript Interface

```typescript
interface ParsedMicroStep {
  title: string;
  estimatedMinutes: number;
}

interface ParsedTask {
  title: string;
  priority: number;
  microSteps: ParsedMicroStep[];
}

interface ParsedProject {
  title: string;
  emoji: string;
  tasks: ParsedTask[];
}

interface ParsedBrainDump {
  projects: ParsedProject[];
  unstructuredNotes: string;
}
```

### 4.5 Post-Parse Commit Flow

After the client receives the `ParsedBrainDump` JSON:

1. Display a preview screen showing the parsed projects, tasks, and micro-steps.
2. User can edit titles, reorder, delete, or add items before confirming.
3. On confirm, the client writes to the database in a single transaction:
   - Insert/update `brain_dumps` row with `ai_response_json` and `processed = true`.
   - Insert `projects` rows.
   - Insert `tasks` rows linked to their projects.
   - Insert `micro_steps` rows linked to their tasks. Each micro-step's `focus_energy_reward` is set by a **variable ratio schedule**: a random value between 5 and 25 FE, weighted toward lower values (mimicking slot-machine psychology to sustain engagement without exploitation).
4. Optimistic UI: Zustand store is updated immediately; Supabase insert happens in background.

### 4.6 Focus Energy — Variable Ratio Reward

The FE reward for each Micro-Step is determined at creation time, not at completion. This prevents users from gaming the system and preserves the surprise element.

```typescript
function generateFocusEnergyReward(): number {
  const roll = Math.random();
  if (roll < 0.50) return 5;       // 50% chance: 5 FE
  if (roll < 0.80) return 10;      // 30% chance: 10 FE
  if (roll < 0.95) return 15;      // 15% chance: 15 FE
  return 25;                        //  5% chance: 25 FE (jackpot)
}
```

A Spark (completion) reveals the hidden reward with a celebratory animation and haptic burst.

### 4.7 Forgiveness Engine (Drift & Pivot)

**Drift Detection (client-side, periodic):**

Every time the task list screen mounts or the app returns to foreground, a local check runs:
- For each task with `status = 'active'` and a `scheduled_date` in the past, set `status = 'drifted'` and record `drift_detected_at`.
- No red badges. No shame text. The task simply shifts to a gentle "Drifted" category styled with muted, soft colors.

**Pivot Flow:**

1. When the user views a Drifted task, a "Let's Pivot" button appears.
2. Tapping it calls the `handle-drift` Edge Function with the drifted task IDs.
3. The Edge Function sends a prompt to GPT-4o:

```
The user has these tasks that drifted past their planned date.
Gently acknowledge this without shame. Suggest options:
- Reschedule to tomorrow
- Reschedule to a specific day
- Break it down further into even smaller steps
- Let it go (archive)

Respond as JSON:
{
  "message": "string (empathetic, 1-2 sentences)",
  "suggestions": [
    {
      "taskId": "string",
      "options": ["reschedule_tomorrow", "reschedule_pick_date", "break_down_further", "archive"],
      "aiRecommendation": "string (one of the options)"
    }
  ]
}
```

4. Client displays the AI's empathetic message and the options. User picks one per task.

### 4.8 Morning Sync Flow

1. At the user's configured `morning_sync_time`, a push notification fires: "Good morning. Ready to map out your day?"
2. User opens the app, lands on the Morning Sync screen.
3. Optional: user selects their energy level (`low`, `balanced`, `high`).
4. Client calls `generate-morning-sync` with `userId` and `energyLevel`.
5. The Edge Function queries all `pending` and `active` tasks, their micro-steps, and sends to GPT-4o:

```
Given the user's pending tasks and micro-steps below, and their energy level
of "{energyLevel}", create a realistic daily timeline.

Rules:
- For "low" energy: schedule max 3 tasks, generous breaks, shorter focus blocks.
- For "balanced": schedule 4-6 tasks with standard pacing.
- For "high": pack more in but still include breaks.
- Include at least one break every 90 minutes.
- Suggest a Pulse (focus session) duration for each block.
- Be encouraging, not demanding.

Respond as JSON:
{
  "greeting": "string (short, warm greeting)",
  "timelineBlocks": [
    {
      "taskId": "string",
      "microStepIds": ["string"],
      "startTime": "HH:mm",
      "endTime": "HH:mm",
      "suggestedPulseMinutes": number,
      "label": "string (friendly description)"
    }
  ],
  "totalEstimatedMinutes": number,
  "encouragement": "string (closing motivational line)"
}
```

6. Client stores the plan in `daily_plans` and renders an interactive timeline view.

### 4.9 SOS Protocol Flow

1. User taps the SOS / panic button (always accessible, floating action or gesture).
2. UI immediately dims (lower brightness, desaturated palette, calming transition).
3. Client calls `handle-sos` Edge Function.
4. The Edge Function queries today's active tasks and micro-steps, selects the single shortest one, and responds:

```json
{
  "validationMessage": "It's okay. Your brain is overwhelmed and that's not a failure. Let's simplify.",
  "suggestion": "rest | tiny_task",
  "tinyTask": {
    "microStepId": "uuid",
    "title": "string",
    "estimatedMinutes": 2
  },
  "tasksCollapsed": 7
}
```

5. Client collapses all active tasks to `archived` (sweeps them away with a gentle fade animation).
6. Displays two options: "I'll rest" or the tiny task title. No pressure.
7. Logs the event to `sos_events`.

---

## 5. Phased Development Roadmap

### Phase 1 — Foundation (Weeks 1-2)

**Goal:** Authentication, onboarding, navigation shell, and the Aura companion.

| Deliverable | Details |
|---|---|
| **Supabase Auth Integration** | Email/password + Apple Sign-In + Google Sign-In via `supabase.auth`. Auth state managed in `useAuthStore`. Protected route groups in Expo Router. |
| **Database Migrations** | All 11 tables from Section 3 created via Supabase migration files. RLS policies for every table. Trigger to auto-create `profiles` row on auth signup. |
| **Onboarding Flow** | 3-screen flow: (1) Welcome + name input, (2) Aura generation — user picks a base hue, orb renders in real-time via Skia, (3) Energy preference selection. Completes in under 60 seconds. |
| **Aura Orb Component** | `@shopify/react-native-skia` canvas rendering a procedurally animated glowing orb. Responds to `base_hue` and `aura_seed`. Placeholder particle system for future Glow unlocks. |
| **Navigation Shell** | Tab navigator with 4 tabs: Home, Brain Dump, Tasks, Aura. Modal routes for Pulse and SOS. |
| **Theme System** | Palette definitions in `src/constants/theme.ts`. `useUIStore` tracks `activePalette` and dynamically overrides NativeWind CSS variables. Default dark palette matches existing `tailwind.config.js`. |
| **Rewards Catalog Seed** | Insert initial set of 5 Palettes, 3 Soundscapes, and 4 Glows into `rewards_catalog` via a seed migration. |

### Phase 2 — Core Loop (Weeks 3-5)

**Goal:** Brain Dump, AI parsing, task management, and Morning Sync.

| Deliverable | Details |
|---|---|
| **Brain Dump Screen** | Two-mode input: (1) Voice — tap-to-record with `expo-av`, waveform visualizer, auto-upload to Supabase Storage. (2) Text — multi-line input with placeholder prompts. |
| **`transcribe-voice` Edge Function** | Receives storage path, downloads audio, calls Whisper API, returns transcript. |
| **`parse-brain-dump` Edge Function** | Receives raw text, calls GPT-4o with structured prompt (Section 4.3), returns `ParsedBrainDump` JSON. Includes retry logic and error handling. |
| **Parse Preview Screen** | Displays AI-parsed projects/tasks/micro-steps in an editable list. User can rename, delete, reorder, add items. Confirm button commits to database. |
| **Task List Screen** | Grouped by Project. Each Task expandable to show Micro-Steps. Spark action (checkbox) triggers haptic (`expo-haptics`), FE award animation, and status update. |
| **Drift Detection** | Client-side check on task list mount. Tasks past their scheduled date shift to `drifted` with gentle visual treatment. |
| **Morning Sync Notification** | `expo-notifications` schedules a daily local notification at `morning_sync_time`. |
| **`generate-morning-sync` Edge Function** | Queries user's pending tasks, calls GPT-4o, returns `DailyPlan` JSON. |
| **Morning Sync Screen** | Energy level picker + interactive daily timeline generated by AI. Tasks are tappable to start a Pulse. |
| **Zustand Stores** | `useTaskStore` (projects, tasks, micro-steps CRUD + Supabase sync), `useAuthStore` (session, profile), wired to Supabase real-time subscriptions for multi-device sync. |

### Phase 3 — Engagement (Weeks 6-8)

**Goal:** Gamification, rewards, Body Doubling, and sensory feedback.

| Deliverable | Details |
|---|---|
| **Focus Energy System** | `useGameStore` expanded: FE balance, `addFocusEnergy()`, `spendFocusEnergy()`. Variable ratio rewards applied on Micro-Step creation. Spark completion reveals hidden FE amount with animation. |
| **Rewards Shop (Aura Screen)** | Grid of locked/unlocked Palettes, Soundscapes, and Glows. Purchase flow: confirm spend, deduct FE, insert `user_rewards`, celebratory animation. Equip/unequip toggle. |
| **Palette Switching** | Equipping a Palette updates `useUIStore.activePalette`, which overrides Tailwind CSS variables globally. Smooth color transition animation. |
| **Soundscape Player** | Persistent mini-player bar. `expo-av` plays looping ambient audio. Volume control. Plays across all screens. Pauses on app background. |
| **Glow System** | Equipping a Glow adds particle effects to the Aura orb via Skia shaders. Multiple Glows can be equipped simultaneously (stacking effects). |
| **Pulse (Body Doubling) Mode** | Full-screen modal: timer countdown, stripped-down UI. AI check-in notifications every 15 minutes via local notifications. On completion, FE bonus awarded. Session logged to `focus_sessions`. |
| **Haptic Feedback** | `expo-haptics` triggers: light impact on Spark, medium on Pulse completion, success notification on reward unlock. |
| **Spark Celebration Animation** | Reanimated + Skia: particle burst from the completed Micro-Step, FE counter incrementing animation, orb pulses briefly. |

### Phase 4 — Empathy & Polish (Weeks 9-10)

**Goal:** Forgiveness Engine, SOS Protocol, and production readiness.

| Deliverable | Details |
|---|---|
| **Forgiveness Engine** | `handle-drift` Edge Function. "Let's Pivot" UI flow for Drifted tasks. Reschedule, break down further, or archive — all without shame language. |
| **SOS Protocol** | Panic button accessible from all screens (floating or swipe gesture). Triggers: UI dims (animated desaturation), `handle-sos` Edge Function called, tasks collapsed, two-option display (rest or tiny task). Event logged. |
| **SOS Pattern Detection** | If a user triggers SOS 3+ times in a week, the Morning Sync AI adjusts by scheduling fewer tasks and suggesting more breaks. Data from `sos_events`. |
| **Animation Polish** | Screen transitions (shared element transitions via Reanimated), loading skeletons, micro-interactions on every tappable element, smooth list reordering. |
| **Accessibility Pass** | Semantic labels on all interactive elements, dynamic type support, reduced motion preference respected (disable particle effects), screen reader announcements for Spark and SOS events. |
| **Error Handling & Offline** | Zustand persist middleware for offline task viewing. Queue mutations when offline, replay on reconnect. Graceful error states for failed AI calls (fallback to manual task entry). |
| **TestFlight / Internal Testing** | EAS Build configuration, environment variable management, beta distribution. |

---

## Appendix A — Key Design Principles

1. **Never shame.** No red text. No overdue counters. No streaks that can be "broken." Drift is neutral. Pivot is empowering.
2. **Friction is the enemy.** Every interaction should require the minimum possible taps. Voice-first input. AI does the structuring.
3. **Dopamine by design.** Variable ratio rewards, surprise FE amounts, particle effects, haptics — all calibrated to reward effort without creating compulsion.
4. **The AI is a partner, not a manager.** Aura suggests. The user decides. The AI never assigns guilt or urgency the user didn't express.
5. **Sensory richness.** Dark, calming UI. Ambient soundscapes. Smooth animations. The app should feel like a sanctuary, not a spreadsheet.

---

## Appendix B — Environment Variables

| Variable | Location | Description |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | `.env` (client) | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | `.env` (client) | Supabase anonymous/public key |
| `OPENAI_API_KEY` | Supabase Edge Function secrets | OpenAI API key — **never** exposed to client |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Edge Function secrets | For Edge Functions that need admin DB access |
