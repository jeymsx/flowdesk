import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Without credentials the landing page and /demo still work; only sign-in
// and synced data need the backend. createClient throws on an empty URL,
// which would blank the whole app, so fall back to an unreachable placeholder.
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const BACKEND_UNAVAILABLE_MESSAGE =
  'Sign-in is unavailable right now. Try the demo instead.';

export const supabase = createClient<Database>(
  (isSupabaseConfigured && supabaseUrl) || 'https://placeholder.supabase.invalid',
  (isSupabaseConfigured && supabaseAnonKey) || 'placeholder-anon-key',
);
