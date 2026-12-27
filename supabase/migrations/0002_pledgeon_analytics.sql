-- Pledgeon Analytics, Usage Tracking, Returning Users & Admin Moderation
-- Run this once in your Pledgeon Supabase SQL Editor.
-- Safe to re-run (all statements are idempotent).

-- Ensure authenticated students have explicit table grants for their own RLS-protected rows.
grant select, insert, update on public.pledgeon_state to authenticated;
grant select, insert, update on public.pledgeon_smart_plans to authenticated;
grant select, insert, update, delete on public.pledgeon_calendar_events to authenticated;

create table if not exists public.pledgeon_visitors (
  visitor_id text primary key check (char_length(visitor_id) between 8 and 80),
  user_id uuid references auth.users (id) on delete set null,
  is_anonymous boolean not null default true,
  display_name text,
  exam text,
  device text not null default 'Unknown',
  browser text not null default 'Unknown',
  visit_count integer not null default 0,
  click_count integer not null default 0,
  usage_seconds integer not null default 0,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  is_banned boolean not null default false,
  banned_at timestamptz
);

-- Privacy guarantee: never store emails or private "My Enemy" pledge data in analytics/state tables.
alter table public.pledgeon_visitors drop column if exists email;

update public.pledgeon_state
  set state_json = state_json - 'distraction' - 'distractionDate' - 'distractionPledge'
  where state_json ?| array['distraction', 'distractionDate', 'distractionPledge'];

create index if not exists idx_pledgeon_visitors_last_seen on public.pledgeon_visitors (last_seen_at desc);
create index if not exists idx_pledgeon_visitors_user_id on public.pledgeon_visitors (user_id);

create table if not exists public.pledgeon_events (
  id bigserial primary key,
  visitor_id text not null references public.pledgeon_visitors (visitor_id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  event_type text not null check (event_type in ('visit', 'click', 'usage', 'view')),
  event_name text not null check (char_length(event_name) <= 120),
  created_at timestamptz not null default now()
);

create index if not exists idx_pledgeon_events_created_at on public.pledgeon_events (created_at desc);
create index if not exists idx_pledgeon_events_type on public.pledgeon_events (event_type, created_at desc);

create table if not exists public.pledgeon_admin_secrets (
  key_name text primary key,
  key_sha256 text not null,
  updated_at timestamptz not null default now()
);

-- Enable RLS and block all direct client access (all reads/writes go through security definer RPCs).
alter table public.pledgeon_visitors enable row level security;
alter table public.pledgeon_events enable row level security;
alter table public.pledgeon_admin_secrets enable row level security;

revoke all on public.pledgeon_visitors from anon, authenticated;
revoke all on public.pledgeon_events from anon, authenticated;
revoke all on public.pledgeon_admin_secrets from anon, authenticated;

-- Store SHA-256 hash of Team Alum's PLEDGEON_ANALYTICS_KEY (raw key lives only in Vercel env vars).
insert into public.pledgeon_admin_secrets (key_name, key_sha256, updated_at)
values ('analytics_key', 'b538280216725460cebd6e3f837741abb8f63c6632c452536a8fba1c4a926acc', now())
on conflict (key_name) do update
  set key_sha256 = excluded.key_sha256,
      updated_at = now();

-- Public tracking RPC called by the Pledgeon web app. Returns { is_banned: boolean }.
create or replace function public.pledgeon_track_event(
  p_visitor_id text,
  p_event_type text,
  p_event_name text default 'app',
  p_device text default 'Unknown',
  p_browser text default 'Unknown',
  p_is_anonymous boolean default true,
  p_display_name text default null,
  p_email text default null,
  p_exam text default null,
  p_usage_seconds integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_banned boolean := false;
  v_clean_name text := nullif(left(coalesce(trim(p_display_name), ''), 80), '');
  v_clean_exam text := nullif(left(coalesce(trim(p_exam), ''), 40), '');
  v_clean_event text := left(coalesce(nullif(trim(p_event_name), ''), 'app'), 120);
  v_usage integer := greatest(0, least(coalesce(p_usage_seconds, 0), 300));
  v_anon boolean := case when v_uid is not null then false else coalesce(p_is_anonymous, true) end;
begin
  if p_visitor_id is null or char_length(p_visitor_id) < 8 or char_length(p_visitor_id) > 80 then
    return jsonb_build_object('ok', false, 'is_banned', false);
  end if;

  if p_event_type not in ('visit', 'click', 'usage', 'view') then
    return jsonb_build_object('ok', false, 'is_banned', false);
  end if;

  -- Check if banned by visitor_id OR authenticated user_id.
  select exists (
    select 1 from public.pledgeon_visitors
    where is_banned = true
      and (visitor_id = p_visitor_id or (v_uid is not null and user_id = v_uid))
  ) into v_banned;

  insert into public.pledgeon_visitors (
    visitor_id, user_id, is_anonymous, display_name, exam,
    device, browser, visit_count, click_count, usage_seconds,
    first_seen_at, last_seen_at
  )
  values (
    p_visitor_id, v_uid, v_anon, v_clean_name, v_clean_exam,
    left(coalesce(p_device, 'Unknown'), 40),
    left(coalesce(p_browser, 'Unknown'), 40),
    case when p_event_type = 'visit' then 1 else 0 end,
    case when p_event_type = 'click' then 1 else 0 end,
    case when p_event_type = 'usage' then v_usage else 0 end,
    now(), now()
  )
  on conflict (visitor_id) do update set
    user_id = coalesce(v_uid, public.pledgeon_visitors.user_id),
    is_anonymous = case when v_uid is not null or public.pledgeon_visitors.user_id is not null then false else v_anon end,
    display_name = coalesce(v_clean_name, public.pledgeon_visitors.display_name),
    exam = coalesce(v_clean_exam, public.pledgeon_visitors.exam),
    device = left(coalesce(nullif(p_device, ''), public.pledgeon_visitors.device), 40),
    browser = left(coalesce(nullif(p_browser, ''), public.pledgeon_visitors.browser), 40),
    visit_count = public.pledgeon_visitors.visit_count + case when p_event_type = 'visit' then 1 else 0 end,
    click_count = public.pledgeon_visitors.click_count + case when p_event_type = 'click' then 1 else 0 end,
    usage_seconds = public.pledgeon_visitors.usage_seconds + case when p_event_type = 'usage' then v_usage else 0 end,
    last_seen_at = now();

  if not v_banned and p_event_type in ('visit', 'click', 'view') then
    insert into public.pledgeon_events (visitor_id, user_id, event_type, event_name)
    values (p_visitor_id, v_uid, p_event_type, v_clean_event);
  end if;

  return jsonb_build_object('ok', true, 'is_banned', v_banned);
end;
$$;

grant execute on function public.pledgeon_track_event(
  text, text, text, text, text, boolean, text, text, text, integer
) to anon, authenticated;

-- Admin analytics RPC (called only by Team Alum's owner-authenticated server route).
create or replace function public.admin_pledgeon_analytics(p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_expected text;
  v_actual text;
  v_result jsonb;
begin
  select key_sha256 into v_expected
  from public.pledgeon_admin_secrets
  where key_name = 'analytics_key';

  v_actual := encode(sha256(convert_to(coalesce(p_key, ''), 'UTF8')), 'hex');
  if v_expected is null or v_actual <> v_expected then
    raise exception 'Unauthorized analytics key' using errcode = '28000';
  end if;

  select jsonb_build_object(
    'totalVisits', coalesce((select sum(visit_count) from public.pledgeon_visitors), 0),
    'uniqueVisitors', coalesce((select count(*) from public.pledgeon_visitors), 0),
    'returningUsers', coalesce((select count(*) from public.pledgeon_visitors where visit_count >= 2), 0),
    'todayVisits', coalesce((select count(*) from public.pledgeon_events where event_type = 'visit' and created_at >= date_trunc('day', now())), 0),
    'monthVisits', coalesce((select count(*) from public.pledgeon_events where event_type = 'visit' and created_at >= date_trunc('month', now())), 0),
    'totalClicks', coalesce((select sum(click_count) from public.pledgeon_visitors), 0),
    'totalUsageSeconds', coalesce((select sum(usage_seconds) from public.pledgeon_visitors), 0),
    'registeredUsers', coalesce((select count(*) from public.pledgeon_visitors where is_anonymous = false), 0),
    'anonymousUsers', coalesce((select count(*) from public.pledgeon_visitors where is_anonymous = true), 0),
    'bannedCount', coalesce((select count(*) from public.pledgeon_visitors where is_banned = true), 0),
    'dailyVisits', coalesce((
      select jsonb_object_agg(d, c)
      from (
        select to_char(created_at at time zone 'UTC', 'YYYY-MM-DD') as d, count(*) as c
        from public.pledgeon_events
        where event_type = 'visit' and created_at >= now() - interval '30 days'
        group by 1
        order by 1
      ) t
    ), '{}'::jsonb),
    'dailyClicks', coalesce((
      select jsonb_object_agg(d, c)
      from (
        select to_char(created_at at time zone 'UTC', 'YYYY-MM-DD') as d, count(*) as c
        from public.pledgeon_events
        where event_type = 'click' and created_at >= now() - interval '30 days'
        group by 1
        order by 1
      ) t
    ), '{}'::jsonb),
    'topClicks', coalesce((
      select jsonb_object_agg(name, c)
      from (
        select event_name as name, count(*) as c
        from public.pledgeon_events
        where event_type in ('click', 'view') and created_at >= now() - interval '30 days'
        group by 1
        order by 2 desc
        limit 10
      ) t
    ), '{}'::jsonb),
    'exams', coalesce((
      select jsonb_object_agg(label, c)
      from (
        select coalesce(nullif(exam, ''), 'Not chosen') as label, count(*) as c
        from public.pledgeon_visitors
        group by 1
        order by 2 desc
      ) t
    ), '{}'::jsonb),
    'browsers', coalesce((
      select jsonb_object_agg(browser, c)
      from (
        select browser, count(*) as c
        from public.pledgeon_visitors
        group by 1
        order by 2 desc
      ) t
    ), '{}'::jsonb),
    'devices', coalesce((
      select jsonb_object_agg(device, c)
      from (
        select device, count(*) as c
        from public.pledgeon_visitors
        group by 1
        order by 2 desc
      ) t
    ), '{}'::jsonb),
    'recentVisitors', coalesce((
      select jsonb_agg(row_json)
      from (
        select jsonb_build_object(
          'visitorId', visitor_id,
          'isAnonymous', is_anonymous,
          'displayName', display_name,
          'exam', exam,
          'device', device,
          'browser', browser,
          'visitCount', visit_count,
          'clickCount', click_count,
          'usageSeconds', usage_seconds,
          'firstSeenAt', first_seen_at,
          'lastSeenAt', last_seen_at,
          'isBanned', is_banned
        ) as row_json
        from public.pledgeon_visitors
        order by last_seen_at desc
        limit 100
      ) t
    ), '[]'::jsonb),
    'lastUpdated', now()
  ) into v_result;

  return v_result;
end;
$$;

grant execute on function public.admin_pledgeon_analytics(text) to anon, authenticated;

-- Admin moderation RPC: ban, unban, or remove any anonymous or registered visitor.
create or replace function public.admin_pledgeon_moderate_visitor(
  p_key text,
  p_visitor_id text,
  p_action text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_expected text;
  v_actual text;
  v_uid uuid;
begin
  select key_sha256 into v_expected
  from public.pledgeon_admin_secrets
  where key_name = 'analytics_key';

  v_actual := encode(sha256(convert_to(coalesce(p_key, ''), 'UTF8')), 'hex');
  if v_expected is null or v_actual <> v_expected then
    raise exception 'Unauthorized analytics key' using errcode = '28000';
  end if;

  if p_action not in ('ban', 'unban', 'remove') then
    raise exception 'Invalid moderation action' using errcode = '22023';
  end if;

  if p_action = 'ban' then
    update public.pledgeon_visitors
      set is_banned = true, banned_at = now()
      where visitor_id = p_visitor_id;
  elsif p_action = 'unban' then
    update public.pledgeon_visitors
      set is_banned = false, banned_at = null
      where visitor_id = p_visitor_id;
  elsif p_action = 'remove' then
    select user_id into v_uid from public.pledgeon_visitors where visitor_id = p_visitor_id;
    delete from public.pledgeon_visitors where visitor_id = p_visitor_id;
    if v_uid is not null then
      delete from public.pledgeon_state where user_id = v_uid;
      delete from public.pledgeon_smart_plans where user_id = v_uid;
      delete from public.pledgeon_calendar_events where user_id = v_uid;
    end if;
  end if;

  return jsonb_build_object('ok', true, 'action', p_action, 'visitorId', p_visitor_id);
end;
$$;

grant execute on function public.admin_pledgeon_moderate_visitor(text, text, text) to anon, authenticated;
