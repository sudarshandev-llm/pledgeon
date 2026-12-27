-- Pledgeon Supabase schema (run once in your Supabase SQL Editor)
-- Strict Row Level Security ensures every student can only access their own rows.

create table if not exists public.pledgeon_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.pledgeon_smart_plans (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.pledgeon_calendar_events (
  id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  event_date text not null,
  title text not null check (char_length(title) <= 120),
  event_type text not null check (event_type in ('study', 'test', 'exam')),
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.pledgeon_state enable row level security;
alter table public.pledgeon_smart_plans enable row level security;
alter table public.pledgeon_calendar_events enable row level security;

drop policy if exists "pledgeon_state_owner_select" on public.pledgeon_state;
create policy "pledgeon_state_owner_select"
  on public.pledgeon_state for select
  using (auth.uid() = user_id);

drop policy if exists "pledgeon_state_owner_insert" on public.pledgeon_state;
create policy "pledgeon_state_owner_insert"
  on public.pledgeon_state for insert
  with check (auth.uid() = user_id);

drop policy if exists "pledgeon_state_owner_update" on public.pledgeon_state;
create policy "pledgeon_state_owner_update"
  on public.pledgeon_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "pledgeon_smart_plans_owner_select" on public.pledgeon_smart_plans;
create policy "pledgeon_smart_plans_owner_select"
  on public.pledgeon_smart_plans for select
  using (auth.uid() = user_id);

drop policy if exists "pledgeon_smart_plans_owner_insert" on public.pledgeon_smart_plans;
create policy "pledgeon_smart_plans_owner_insert"
  on public.pledgeon_smart_plans for insert
  with check (auth.uid() = user_id);

drop policy if exists "pledgeon_smart_plans_owner_update" on public.pledgeon_smart_plans;
create policy "pledgeon_smart_plans_owner_update"
  on public.pledgeon_smart_plans for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "pledgeon_calendar_owner_all" on public.pledgeon_calendar_events;
create policy "pledgeon_calendar_owner_all"
  on public.pledgeon_calendar_events for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
