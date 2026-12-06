import { supabase } from './supabase';
import type { FeedbackType } from '../types/domain';

export async function submitFeedback(userId: string | null | undefined, type: FeedbackType, message: string): Promise<void> {
  const { error } = await supabase
    .from('feedback')
    .insert({ user_id: userId || null, type, message });
  if (error) throw error;
}

export async function deleteFeedback(id: string): Promise<void> {
  const { error } = await supabase.from('feedback').delete().eq('id', id);
  if (error) throw error;
}
