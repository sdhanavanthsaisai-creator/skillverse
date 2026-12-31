-- ===========================================================================
-- SkillVerse · initial database schema
-- Run with `supabase db push` or paste into the Supabase SQL editor.
-- ===========================================================================

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Reference catalog (mirrors packages/shared/src/constants)
-- ---------------------------------------------------------------------------

create table if not exists public.skills (
  id text primary key,
  name text not null,
  description text not null default '',
  category text not null check (category in ('language', 'core', 'web', 'data-ai', 'systems', 'career')),
  language text,
  difficulty text not null check (difficulty in ('beginner', 'intermediate', 'advanced')),
  estimated_hours integer not null default 0 check (estimated_hours >= 0),
  prerequisites text[] not null default '{}',
  objectives text[] not null default '{}',
  mission_ids text[] not null default '{}',
  world_id text
);

create table if not exists public.careers (
  id text primary key,
  title text not null,
  description text not null default '',
  icon text not null default 'code',
  accent text not null default '#7057FF',
  target_roles text[] not null default '{}',
  salary_min_lpa integer not null default 0,
  salary_max_lpa integer not null default 0,
  required_skill_ids text[] not null default '{}'
);

-- ---------------------------------------------------------------------------
-- Player data (one row per auth user, protected by RLS)
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  avatar_id text not null default 'nova',
  college text not null default '',
  degree text not null default '',
  academic_year text not null default '1' check (academic_year in ('1', '2', '3', '4', 'graduate')),
  career_goal_id text not null default '',
  salary_ambition_lpa integer not null default 12 check (salary_ambition_lpa between 1 and 200),
  skills jsonb not null default '[]'::jsonb,
  preferences jsonb not null default '{}'::jsonb,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create table if not exists public.player_stats (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  xp integer not null default 0 check (xp >= 0),
  streak integer not null default 0 check (streak >= 0),
  last_active_day date,
  updated_at timestamptz not null default now()
);

drop trigger if exists player_stats_set_updated_at on public.player_stats;
create trigger player_stats_set_updated_at
  before update on public.player_stats
  for each row execute function public.set_updated_at();

create table if not exists public.mission_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  mission_id text not null,
  world_id text not null,
  title text not null default '',
  xp_earned integer not null default 0 check (xp_earned >= 0),
  completed_at timestamptz not null default now(),
  unique (user_id, mission_id)
);
create index if not exists mission_completions_user_idx on public.mission_completions (user_id, completed_at desc);

create table if not exists public.achievements (
  user_id uuid not null references public.profiles (id) on delete cascade,
  achievement_id text not null,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table if not exists public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  career_goal_id text not null,
  title text not null,
  summary text not null default '',
  source text not null check (source in ('ai', 'catalog')),
  plan jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists roadmaps_user_idx on public.roadmaps (user_id, created_at desc);

create table if not exists public.chat_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null default 'New chat',
  created_at timestamptz not null default now()
);
create index if not exists chat_threads_user_idx on public.chat_threads (user_id, created_at desc);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.chat_threads (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  meta jsonb,
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_thread_idx on public.chat_messages (thread_id, created_at);

-- Validated WorldSpec documents (built-in presets and AI-generated worlds).
create table if not exists public.game_specs (
  id text primary key,
  user_id uuid references public.profiles (id) on delete set null,
  title text not null,
  prompt text not null default '',
  spec jsonb not null,
  source text not null default 'ai' check (source in ('preset', 'ai')),
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists game_specs_public_idx on public.game_specs (is_public, created_at desc);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  mission_id text not null,
  language text not null,
  code text not null,
  passed boolean not null default false,
  test_results jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists submissions_user_idx on public.submissions (user_id, mission_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.skills enable row level security;
alter table public.careers enable row level security;
alter table public.profiles enable row level security;
alter table public.player_stats enable row level security;
alter table public.mission_completions enable row level security;
alter table public.achievements enable row level security;
alter table public.roadmaps enable row level security;
alter table public.chat_threads enable row level security;
alter table public.chat_messages enable row level security;
alter table public.game_specs enable row level security;
alter table public.submissions enable row level security;

-- Reference data: readable by everyone, writable only through the SQL editor / service role.
drop policy if exists "skills are readable" on public.skills;
create policy "skills are readable" on public.skills for select using (true);

drop policy if exists "careers are readable" on public.careers;
create policy "careers are readable" on public.careers for select using (true);

-- Profiles: each user reads and writes only their own row.
drop policy if exists "profiles are owned by the user" on public.profiles;
create policy "profiles are owned by the user" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "player_stats are owned by the user" on public.player_stats;
create policy "player_stats are owned by the user" on public.player_stats
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "mission_completions are owned by the user" on public.mission_completions;
create policy "mission_completions are owned by the user" on public.mission_completions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "achievements are owned by the user" on public.achievements;
create policy "achievements are owned by the user" on public.achievements
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "roadmaps are owned by the user" on public.roadmaps;
create policy "roadmaps are owned by the user" on public.roadmaps
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "chat_threads are owned by the user" on public.chat_threads;
create policy "chat_threads are owned by the user" on public.chat_threads
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "chat_messages are owned by the thread owner" on public.chat_messages;
create policy "chat_messages are owned by the thread owner" on public.chat_messages
  for all
  using (exists (select 1 from public.chat_threads t where t.id = thread_id and t.user_id = auth.uid()))
  with check (exists (select 1 from public.chat_threads t where t.id = thread_id and t.user_id = auth.uid()));

-- Game specs: public worlds are readable by anyone; owners manage their own.
drop policy if exists "game_specs are readable when public or owned" on public.game_specs;
create policy "game_specs are readable when public or owned" on public.game_specs
  for select using (is_public or auth.uid() = user_id);

drop policy if exists "game_specs are insertable by their owner" on public.game_specs;
create policy "game_specs are insertable by their owner" on public.game_specs
  for insert with check (auth.uid() = user_id);

drop policy if exists "game_specs are updatable by their owner" on public.game_specs;
create policy "game_specs are updatable by their owner" on public.game_specs
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "game_specs are deletable by their owner" on public.game_specs;
create policy "game_specs are deletable by their owner" on public.game_specs
  for delete using (auth.uid() = user_id);

drop policy if exists "submissions are owned by the user" on public.submissions;
create policy "submissions are owned by the user" on public.submissions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
