import { supabase } from './supabase';
import { encryptNote, decryptNote, decryptNotes } from '../lib/notesCrypto';
import type { DecryptedNote } from '../types/domain';

export interface NoteDraft {
  title?: string;
  content?: string;
  tags?: string[];
}

export async function fetchNotes(userId: string): Promise<DecryptedNote[]> {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return decryptNotes(userId, data ?? []);
}

export async function createNote(userId: string, title = '', content = '', tags: string[] = []): Promise<DecryptedNote> {
  const encrypted = await encryptNote(userId, { title, content, tags });
  const { data, error } = await supabase
    .from('notes')
    .insert({ user_id: userId, ...encrypted })
    .select()
    .single();
  if (error) throw error;
  return decryptNote(userId, data);
}

export async function updateNote(id: string, updates: NoteDraft, userId: string): Promise<DecryptedNote> {
  const fieldsToEncrypt: NoteDraft = {};
  if ('title' in updates) fieldsToEncrypt.title = updates.title;
  if ('content' in updates) fieldsToEncrypt.content = updates.content;
  if ('tags' in updates) fieldsToEncrypt.tags = updates.tags;

  const encrypted = Object.keys(fieldsToEncrypt).length
    ? await encryptNote(userId, {
        title: fieldsToEncrypt.title ?? '',
        content: fieldsToEncrypt.content ?? '',
        tags: fieldsToEncrypt.tags ?? [],
      })
    : {};

  const { data, error } = await supabase
    .from('notes')
    .update({ ...encrypted, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single();
  if (error) throw error;
  return decryptNote(userId, data);
}

export async function deleteNote(id: string, userId: string): Promise<void> {
  const { error } = await supabase.from('notes').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
}
