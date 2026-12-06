-- Step A (additive). Safe to run while the previous client is still live:
-- the old client keeps working, the new client needs these functions.
--
-- * award_xp: same reasons and amounts as before, now
--     - adds XP atomically (no read-then-write race),
--     - creates the profile row if it is missing (XP was silently lost before),
--     - awards each daily challenge once per local day and each streak milestone once ever,
--     - caps task_complete / focus_session per day so the RPC can't be looped.
--   Duplicate or capped calls return 0 instead of raising.
-- * save_gamification_daily: the only other client write; stores the daily
--   challenge display state. It cannot touch xp or milestones.
-- * search_path pinned on every SECURITY DEFINER function (advisor 0011).

begin;

-- Backup of the table this step and step B touch. Drop it once everything is verified.
create table if not exists public._backup_20261206_profiles as table public.profiles;
revoke all on public._backup_20261206_profiles from anon, authenticated;
alter table public._backup_20261206_profiles enable row level security;

drop function if exists public.award_xp(text);

create or replace function public.award_xp(p_reason text, p_local_date date default null)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid    uuid := auth.uid();
  v_amount int;
  v_day    date := coalesce(p_local_date, (now() at time zone 'utc')::date);
  v_g      jsonb;
  v_key    text;
  v_cap    int;
  v_count  int;
  v_days   int;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  v_amount := case p_reason
    when 'task_complete'       then 10
    when 'focus_session'       then 15
    when 'challenge_tasks_1'   then 15
    when 'challenge_tasks_2'   then 20
    when 'challenge_tasks_3'   then 25
    when 'challenge_tasks_5'   then 40
    when 'challenge_tasks_all' then 35
    when 'challenge_focus_1'   then 20
    when 'challenge_focus_2'   then 35
    when 'challenge_streak'    then 20
    when 'milestone_7'         then 50
    when 'milestone_30'        then 100
    when 'milestone_100'       then 200
    else 0
  end;
  if v_amount = 0 then
    raise exception 'Unknown XP reason: %', p_reason;
  end if;

  -- The client's local date may differ from UTC by up to 14h either way.
  if abs(v_day - (now() at time zone 'utc')::date) > 1 then
    v_day := (now() at time zone 'utc')::date;
  end if;

  insert into profiles (id) values (v_uid) on conflict (id) do nothing;
  select coalesce(gamification, '{}'::jsonb) into v_g from profiles where id = v_uid for update;

  -- Per-day counters live in gamification.awards = { "date": "...", "<reason>": n }.
  if coalesce(v_g->'awards'->>'date', '') <> v_day::text then
    v_g := jsonb_set(v_g, '{awards}', jsonb_build_object('date', v_day::text));
  end if;
  v_count := coalesce((v_g->'awards'->>p_reason)::int, 0);

  if p_reason like 'challenge_%' then
    v_cap := 1;
  elsif p_reason = 'task_complete' then
    v_cap := 100;
  elsif p_reason = 'focus_session' then
    v_cap := 30;
  end if;

  if p_reason like 'milestone_%' then
    v_days := substring(p_reason from 11)::int;
    if coalesce(v_g->'streakMilestonesClaimed', '[]'::jsonb) @> to_jsonb(v_days) then
      return 0;
    end if;
    v_g := jsonb_set(v_g, '{streakMilestonesClaimed}',
             coalesce(v_g->'streakMilestonesClaimed', '[]'::jsonb) || to_jsonb(v_days));
  elsif v_count >= v_cap then
    return 0;
  else
    v_g := jsonb_set(v_g, array['awards', p_reason], to_jsonb(v_count + 1));
  end if;

  v_g := jsonb_set(v_g, '{xp}', to_jsonb(coalesce((v_g->>'xp')::int, 0) + v_amount));
  update profiles set gamification = v_g, updated_at = now() where id = v_uid;
  return v_amount;
end;
$$;

create or replace function public.save_gamification_daily(p_daily jsonb)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;
  if jsonb_typeof(p_daily) <> 'object'
     or jsonb_typeof(p_daily->'challenges') <> 'array'
     or jsonb_array_length(p_daily->'challenges') > 10
     or length(p_daily::text) > 2000 then
    raise exception 'Invalid daily state';
  end if;
  insert into profiles (id, gamification) values (v_uid, jsonb_build_object('daily', p_daily))
  on conflict (id) do update
    set gamification = jsonb_set(coalesce(profiles.gamification, '{}'::jsonb), '{daily}', p_daily),
        updated_at = now();
end;
$$;

revoke execute on function public.award_xp(text, date) from public, anon;
revoke execute on function public.save_gamification_daily(jsonb) from public, anon;
grant execute on function public.award_xp(text, date) to authenticated;
grant execute on function public.save_gamification_daily(jsonb) to authenticated;

-- The one-argument overload makes rpc('get_leaderboard', { p_limit }) ambiguous.
-- The client always sends p_limit and p_offset.
drop function if exists public.get_leaderboard(integer);

alter function public.get_leaderboard(integer, integer) set search_path = public, pg_temp;
alter function public.is_admin() set search_path = public, pg_temp;
alter function public.get_admin_user_stats() set search_path = public, pg_temp;
alter function public.get_admin_feedback() set search_path = public, pg_temp;

commit;
