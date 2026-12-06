import { supabase } from './supabase';
import type { DailyState, GamificationData } from '../types/domain';

export async function getGamification(userId: string): Promise<GamificationData> {
  const { data, error } = await supabase
    .from('profiles')
    .select('gamification')
    .eq('id', userId)
    .single();
  // PGRST116 = no profile row yet (new user). Anything else is a real failure
  // and must not be mistaken for "0 XP".
  if (error && error.code !== 'PGRST116') throw error;
  return data?.gamification || {};
}

// XP, milestones and per-day award limits are written only by the server
// (award_xp). The client may store the daily-challenge display state, nothing else.
export async function saveDaily(daily: DailyState | null): Promise<void> {
  const { error } = await supabase.rpc('save_gamification_daily', { p_daily: daily });
  if (error) throw error;
}

// Awards XP via a server-validated RPC. The server defines the amount per reason,
// awards each challenge once per day and each milestone once, and returns 0 for
// a duplicate. Returns the amount awarded, or throws on failure.
export async function awardXPRemote(reason: string, localDate: string): Promise<number> {
  let { data, error } = await supabase.rpc('award_xp', { p_reason: reason, p_local_date: localDate });
  // PGRST202: the database still has the one-argument award_xp.
  if (error?.code === 'PGRST202') ({ data, error } = await supabase.rpc('award_xp', { p_reason: reason }));
  if (error) throw error;
  return data ?? 0;
}
