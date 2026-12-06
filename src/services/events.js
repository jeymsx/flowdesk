// @ts-check
import { supabase } from './supabase';
import { DEFAULT_ITEM_COLOR } from '../components/ui/colors';

export async function fetchAllEvents(userId) {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('user_id', userId)
    .order('start_date', { ascending: true })
    .limit(2000);
  if (error) throw error;
  return data ?? [];
}

export async function createEvent(userId, title, startDate, endDate = null, color = DEFAULT_ITEM_COLOR, description = '', tags = []) {
  const { data, error } = await supabase
    .from('events')
    .insert({
      user_id: userId,
      title,
      start_date: startDate,
      end_date: endDate || null,
      color,
      description: description || null,
      tags: tags ?? [],
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateEvent(id, updates, userId) {
  const { data, error } = await supabase
    .from('events')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteEvent(id, userId) {
  const { error } = await supabase.from('events').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
}

export async function renameTagInEvents(userId, oldTag, newTag) {
  const { error } = await supabase.rpc('rename_tag_in_events', {
    p_user_id: userId,
    p_old_tag: oldTag,
    p_new_tag: newTag,
  });
  if (error) throw error;
}
