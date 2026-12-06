-- Step B. Run ONLY after the client that uses award_xp / save_gamification_daily
-- (and no longer upserts profiles.gamification) is live in production.
-- Running it earlier makes the old client's progress saves fail (XP itself is safe:
-- award_xp writes server-side).
--
-- * Clients may write only id/username/updated_at on profiles. gamification is server-only.
-- * Signed-in users can no longer read every profile row; the leaderboard goes through
--   get_leaderboard (SECURITY DEFINER, returns id, username, xp only). The admin dashboard
--   keeps its own "Admin read all profiles" policy.
-- * "Anyone can submit feedback" (with check true) is dropped: it overrode the stricter
--   policy, letting anyone insert feedback as any user_id. Signed-out feedback with
--   user_id null still works through "Authenticated users can submit feedback".

begin;

revoke insert, update on public.profiles from anon, authenticated;
grant insert (id, username, updated_at) on public.profiles to authenticated;
grant update (id, username, updated_at) on public.profiles to authenticated;

drop policy if exists "Authenticated users can read leaderboard data" on public.profiles;
drop policy if exists "Anyone can submit feedback" on public.feedback;

commit;
