import { supabase } from './supabase';
import type { LeaderboardEntry } from '../types/domain';

/**
 * Fetch leaderboard entries ranked by total XP. Goes through the
 * get_leaderboard RPC, which returns only id, username and xp: profiles
 * of other users are not readable directly.
 * @param limit - Number of entries to fetch (default 50)
 * @param offset - Number of entries to skip for pagination
 */
export async function getLeaderboard(limit = 50, offset = 0): Promise<LeaderboardEntry[]> {
  const { data, error } = await supabase.rpc('get_leaderboard', {
    p_limit: limit,
    p_offset: offset,
  });
  if (error) throw error;
  return data || [];
}
