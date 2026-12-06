import { supabase } from './supabase';
import { DEFAULT_ITEM_COLOR } from '../components/ui/colors';
import type { Tag, TagUpdate } from '../types/domain';

export async function fetchTags(userId: string): Promise<Tag[]> {
  const { data, error } = await supabase
    .from('user_tags')
    .select('*')
    .eq('user_id', userId)
    .order('name', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createTag(userId: string, name: string, color: string = DEFAULT_ITEM_COLOR): Promise<Tag> {
  const { data, error } = await supabase
    .from('user_tags')
    .insert({ user_id: userId, name, color })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTag(id: string, updates: TagUpdate, userId: string): Promise<Tag> {
  const { data, error } = await supabase
    .from('user_tags')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTag(id: string, userId: string): Promise<void> {
  const { error } = await supabase.from('user_tags').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
}
