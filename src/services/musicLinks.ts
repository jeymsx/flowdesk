import { supabase } from './supabase';
import type { MusicLinkRow, MusicMediaInput } from '../types/domain';

export async function fetchMusicLinks(userId: string): Promise<MusicLinkRow[]> {
  const { data, error } = await supabase
    .from('music_links')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createMusicLink(userId: string, label: string, media: MusicMediaInput): Promise<MusicLinkRow> {
  const { data, error } = await supabase
    .from('music_links')
    .insert({
      user_id: userId,
      label: label || 'Saved',
      provider: media.provider || 'youtube',
      video_id: media.videoId || null,
      list_id: media.listId || null,
      spotify_type: media.spotifyType || null,
      spotify_id: media.spotifyId || null,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteMusicLink(id: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('music_links')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) throw error;
}
