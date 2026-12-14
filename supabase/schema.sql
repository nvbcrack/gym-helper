-- Gym Helper database. Paste this whole file into Supabase → SQL Editor → Run.

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text,
  age int,
  sex text,
  height_cm numeric,
  weight_kg numeric,
  units text not null default 'metric',
  days_per_week int,
  goal text,
  experience text,
  equipment text,
  session_minutes int,
  limitations text,
  language text not null default 'en',
  onboarded boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.weight_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  weight_kg numeric not null,
  logged_at timestamptz not null default now()
);

create table if not exists public.routines (
  user_id uuid primary key references auth.users on delete cascade default auth.uid(),
  plan jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.workouts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  day date not null,
  created_at timestamptz not null default now(),
  unique (user_id, day)
);

create table if not exists public.badges (
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  badge_id text not null,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

create index if not exists weight_logs_user_idx on public.weight_logs (user_id, logged_at);

-- Row level security: every user can only see and change their own rows.
alter table public.profiles enable row level security;
alter table public.weight_logs enable row level security;
alter table public.routines enable row level security;
alter table public.workouts enable row level security;
alter table public.badges enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own weight logs" on public.weight_logs;
create policy "own weight logs" on public.weight_logs for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own routine" on public.routines;
create policy "own routine" on public.routines for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own workouts" on public.workouts;
create policy "own workouts" on public.workouts for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own badges" on public.badges;
create policy "own badges" on public.badges for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Logged-in users may use the tables (the policies above still limit them to their own rows).
-- Visitors who are not logged in (anon) get no access.
grant usage on schema public to authenticated;
grant select, insert, update, delete on
  public.profiles, public.weight_logs, public.routines, public.workouts, public.badges
  to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Hardening: take away everything else. TRUNCATE in particular would skip the "own rows" rules.
revoke all on public.profiles, public.weight_logs, public.routines, public.workouts, public.badges from anon;
revoke truncate, trigger, references on
  public.profiles, public.weight_logs, public.routines, public.workouts, public.badges
  from authenticated;

-- What you lifted: one row per exercise per day (weight in kg; 0 = bodyweight).
create table if not exists public.exercise_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  day date not null,
  exercise text not null check (char_length(exercise) between 1 and 100),
  weight_kg numeric(6,2) not null default 0 check (weight_kg >= 0 and weight_kg <= 1000),
  reps int not null check (reps between 1 and 200),
  created_at timestamptz not null default now(),
  unique (user_id, day, exercise)
);
create index if not exists exercise_logs_user_exercise on public.exercise_logs (user_id, exercise, day desc);
alter table public.exercise_logs enable row level security;
drop policy if exists "own exercise logs" on public.exercise_logs;
create policy "own exercise logs" on public.exercise_logs for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on public.exercise_logs from anon;
grant select, insert, update, delete on public.exercise_logs to authenticated;
revoke truncate, trigger, references on public.exercise_logs from authenticated;
