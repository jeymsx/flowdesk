import { supabase } from './supabase';
import { DEFAULT_ITEM_COLOR } from '../components/ui/colors';
import type { CalendarEvent, CalendarEventUpdate } from '../types/domain';

export async function fetchAllEvents(userId: string): Promise<CalendarEvent[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('user_id', userId)
    .order('start_date', { ascending: true })
    .limit(2000);
  if (error) throw error;
  return data ?? [];
}

export async function createEvent(
  userId: string,
  title: string,
  startDate: string,
  endDate: string | null = null,
  color: string = DEFAULT_ITEM_COLOR,
  description: string | null = '',
  tags: string[] | null = [],
): Promise<CalendarEvent> {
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

export async function updateEvent(id: string, updates: CalendarEventUpdate, userId: string): Promise<CalendarEvent> {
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

export async function deleteEvent(id: string, userId: string): Promise<void> {
  const { error } = await supabase.from('events').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
}

export async function renameTagInEvents(userId: string, oldTag: string, newTag: string): Promise<void> {
  const { error } = await supabase.rpc('rename_tag_in_events', {
    p_user_id: userId,
    p_old_tag: oldTag,
    p_new_tag: newTag,
  });
  if (error) throw error;
}
