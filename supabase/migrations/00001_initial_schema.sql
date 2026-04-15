-- ============================================================================
-- Project Aura — Initial Schema
-- All 11 tables, RLS policies, auto-create profile trigger, updated_at trigger
-- ============================================================================

-- Helper: auto-update updated_at column
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- ============================================================================
-- 1. profiles (extends Supabase Auth)
-- ============================================================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  onboarding_completed boolean not null default false,
  morning_sync_time time not null default '08:00',
  energy_preference text not null default 'balanced'
    check (energy_preference in ('low', 'balanced', 'high')),
  active_palette_id uuid,
  active_soundscape_id uuid,
  focus_energy integer not null default 0 check (focus_energy >= 0),
  total_sparks integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Auto-create profile on auth signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', 'Friend'));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- 2. auras (one-to-one with profiles)
-- ============================================================================
create table public.auras (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  aura_seed integer not null,
  base_hue integer not null check (base_hue >= 0 and base_hue <= 360),
  level integer not null default 1,
  equipped_glow_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.auras enable row level security;
create policy "Users can view own aura"
  on public.auras for select using (auth.uid() = user_id);
create policy "Users can insert own aura"
  on public.auras for insert with check (auth.uid() = user_id);
create policy "Users can update own aura"
  on public.auras for update using (auth.uid() = user_id);

create trigger auras_updated_at
  before update on public.auras
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 3. projects
-- ============================================================================
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  emoji text,
  brain_dump_id uuid,
  sort_order integer not null default 0,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;
create policy "Users can manage own projects"
  on public.projects for all using (auth.uid() = user_id);

create trigger projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 4. tasks
-- ============================================================================
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'completed', 'drifted', 'pivoted', 'archived')),
  estimated_minutes integer,
  scheduled_date date,
  scheduled_start timestamptz,
  drift_detected_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tasks enable row level security;
create policy "Users can manage own tasks"
  on public.tasks for all using (auth.uid() = user_id);

create trigger tasks_updated_at
  before update on public.tasks
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 5. micro_steps
-- ============================================================================
create table public.micro_steps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  task_id uuid not null references public.tasks(id) on delete cascade,
  title text not null,
  status text not null default 'pending'
    check (status in ('pending', 'sparked', 'skipped')),
  estimated_minutes integer not null default 5,
  focus_energy_reward integer not null default 0,
  sort_order integer not null default 0,
  sparked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.micro_steps enable row level security;
create policy "Users can manage own micro_steps"
  on public.micro_steps for all using (auth.uid() = user_id);

create trigger micro_steps_updated_at
  before update on public.micro_steps
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- 6. brain_dumps
-- ============================================================================
create table public.brain_dumps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  input_type text not null check (input_type in ('voice', 'text')),
  raw_text text not null,
  audio_storage_path text,
  ai_response_json jsonb,
  processed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.brain_dumps enable row level security;
create policy "Users can manage own brain_dumps"
  on public.brain_dumps for all using (auth.uid() = user_id);

-- Add FK from projects.brain_dump_id now that brain_dumps exists
alter table public.projects
  add constraint projects_brain_dump_id_fkey
  foreign key (brain_dump_id) references public.brain_dumps(id);

-- ============================================================================
-- 7. focus_sessions
-- ============================================================================
create table public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  task_id uuid references public.tasks(id),
  started_at timestamptz not null,
  ended_at timestamptz,
  planned_minutes integer not null,
  actual_minutes integer,
  focus_energy_earned integer not null default 0,
  check_in_count integer not null default 0,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.focus_sessions enable row level security;
create policy "Users can manage own focus_sessions"
  on public.focus_sessions for all using (auth.uid() = user_id);

-- ============================================================================
-- 8. rewards_catalog (global, readable by all)
-- ============================================================================
create table public.rewards_catalog (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('palette', 'soundscape', 'glow')),
  name text not null,
  description text,
  cost integer not null,
  asset_payload jsonb not null,
  rarity text not null default 'common'
    check (rarity in ('common', 'rare', 'legendary')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.rewards_catalog enable row level security;
create policy "Anyone can view rewards catalog"
  on public.rewards_catalog for select using (true);

-- Add FK from profiles now that rewards_catalog exists
alter table public.profiles
  add constraint profiles_active_palette_id_fkey
  foreign key (active_palette_id) references public.rewards_catalog(id);
alter table public.profiles
  add constraint profiles_active_soundscape_id_fkey
  foreign key (active_soundscape_id) references public.rewards_catalog(id);

-- ============================================================================
-- 9. user_rewards
-- ============================================================================
create table public.user_rewards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  reward_id uuid not null references public.rewards_catalog(id),
  unlocked_at timestamptz not null default now(),
  is_equipped boolean not null default false,
  unique (user_id, reward_id)
);

alter table public.user_rewards enable row level security;
create policy "Users can manage own user_rewards"
  on public.user_rewards for all using (auth.uid() = user_id);

-- ============================================================================
-- 10. daily_plans
-- ============================================================================
create table public.daily_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_date date not null,
  timeline_json jsonb not null,
  energy_level text check (energy_level in ('low', 'balanced', 'high')),
  ai_message text,
  created_at timestamptz not null default now(),
  unique (user_id, plan_date)
);

alter table public.daily_plans enable row level security;
create policy "Users can manage own daily_plans"
  on public.daily_plans for all using (auth.uid() = user_id);

-- ============================================================================
-- 11. sos_events
-- ============================================================================
create table public.sos_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  triggered_at timestamptz not null default now(),
  tasks_collapsed integer not null,
  ai_suggestion text,
  user_chose text check (user_chose in ('rest', 'tiny_task', 'dismissed')),
  tiny_task_id uuid references public.micro_steps(id),
  created_at timestamptz not null default now()
);

alter table public.sos_events enable row level security;
create policy "Users can manage own sos_events"
  on public.sos_events for all using (auth.uid() = user_id);
