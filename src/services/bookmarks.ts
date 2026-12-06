import { supabase } from './supabase';
import type { Bookmark, BookmarkFields, BookmarkUpdate } from '../types/domain';

export async function fetchBookmarks(userId: string): Promise<Bookmark[]> {
  const { data, error } = await supabase
    .from('bookmarks')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function createBookmark(userId: string, { url, title, annotation, folder }: BookmarkFields): Promise<Bookmark> {
  const { data, error } = await supabase
    .from('bookmarks')
    .insert({ user_id: userId, url, title, annotation: annotation || '', folder: folder || null, favorite: false })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateBookmark(id: string, updates: BookmarkUpdate, userId: string): Promise<Bookmark> {
  const { data, error } = await supabase
    .from('bookmarks')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBookmark(id: string, userId: string): Promise<void> {
  const { error } = await supabase.from('bookmarks').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
}
