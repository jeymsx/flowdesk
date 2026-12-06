import { supabase } from './supabase';
import type { Profile, UsernameProblem } from '../types/domain';

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// Username rules, shared by every editor so a name accepted by one is never
// rejected by another. No DB constraint is defined in this repo, so this is the
// stricter of the two rule sets the editors used before.
export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
const USERNAME_RE = /^[A-Za-z0-9_]+$/;

/**
 * Returns null when valid, otherwise a reason code:
 * 'short' | 'long' | 'chars'. Each editor maps the code to its own copy.
 */
export function validateUsername(value: string | null | undefined): UsernameProblem | null {
  const name = (value ?? '').trim();
  if (name.length < USERNAME_MIN) return 'short';
  if (name.length > USERNAME_MAX) return 'long';
  if (!USERNAME_RE.test(name)) return 'chars';
  return null;
}

export async function checkUsernameAvailable(username: string, userId: string): Promise<boolean> {
  // SECURITY DEFINER RPC: other users' profiles aren't readable directly.
  const { data, error } = await supabase.rpc('check_username_available', {
    p_username: username.trim().toLowerCase(),
    p_user_id: userId,
  });
  if (error) throw error;
  return data === true;
}

export async function upsertProfile(userId: string, updates: { username?: string | null }): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .upsert({ id: userId, ...updates, updated_at: new Date().toISOString() })
    .select()
    .single();
  if (error) throw error;
  return data;
}

/**
 * Whether a thrown save error is a unique-constraint violation (Postgres 23505),
 * i.e. the username was taken between the availability check and the save.
 */
export function isUniqueViolation(error: unknown): boolean {
  // Supabase/PostgREST errors carry code and message; anything else may be thrown.
  const err = error as { code?: string; message?: string } | null | undefined;
  return err?.code === '23505' || Boolean(err?.message?.includes('unique'));
}
