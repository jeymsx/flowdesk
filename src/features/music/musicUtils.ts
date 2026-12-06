import type { MusicMedia, MusicProvider } from '../../types/domain';

/** A pasted link, parsed: YouTube results set videoId/listId, Spotify ones spotifyType/spotifyId. */
export interface ParsedMedia {
  provider: MusicProvider;
  videoId?: string | null;
  listId?: string | null;
  spotifyType?: string | null;
  spotifyId?: string | null;
}

export interface InputHint {
  type: 'error' | 'ok';
  text: string;
}

export function parseYouTubeUrl(url: string): ParsedMedia {
  try {
    const u = new URL(url.trim());
    const videoId =
      u.searchParams.get('v') ||
      (u.hostname === 'youtu.be' ? u.pathname.slice(1).split('?')[0] : null) ||
      (u.pathname.includes('/embed/') && !u.pathname.includes('videoseries')
        ? u.pathname.split('/embed/')[1]?.split('?')[0]
        : null) ||
      null;
    const listId = u.searchParams.get('list') || null;
    return { provider: 'youtube', videoId: videoId || null, listId: listId || null };
  } catch {
    const videoMatch = url.match(/(?:v=|youtu\.be\/|\/embed\/)([a-zA-Z0-9_-]{11})/);
    const listMatch = url.match(/[?&]list=([a-zA-Z0-9_-]+)/);
    return {
      provider: 'youtube',
      videoId: videoMatch?.[1] ?? null,
      listId: listMatch?.[1] ?? null,
    };
  }
}

export function parseSpotifyUrl(url: string): ParsedMedia {
  const input = url.trim();
  if (!input) return { provider: 'spotify', spotifyType: null, spotifyId: null };

  const uriMatch = input.match(/^spotify:(track|album|playlist|episode):([a-zA-Z0-9]+)$/i);
  if (uriMatch) {
    return {
      provider: 'spotify',
      spotifyType: uriMatch[1].toLowerCase(),
      spotifyId: uriMatch[2],
    };
  }

  try {
    const u = new URL(input);
    const host = u.hostname.replace(/^www\./, '');
    if (host !== 'open.spotify.com') {
      return { provider: 'spotify', spotifyType: null, spotifyId: null };
    }

    const parts = u.pathname.split('/').filter(Boolean);
    let idx = 0;
    if (parts[0] === 'embed') idx = 1;
    const spotifyType = parts[idx];
    const spotifyId = parts[idx + 1]?.split('?')[0] || null;

    if (!['track', 'album', 'playlist', 'episode'].includes(spotifyType) || !spotifyId) {
      return { provider: 'spotify', spotifyType: null, spotifyId: null };
    }

    return {
      provider: 'spotify',
      spotifyType,
      spotifyId,
    };
  } catch {
    return { provider: 'spotify', spotifyType: null, spotifyId: null };
  }
}

export function autoLabel(media: ParsedMedia): string {
  if (media.provider === 'spotify') {
    if (media.spotifyType === 'playlist') return 'Spotify Playlist';
    if (media.spotifyType === 'album') return 'Spotify Album';
    if (media.spotifyType === 'episode') return 'Spotify Episode';
    return 'Spotify Track';
  }

  if (media.listId && !media.videoId) return 'Playlist';
  if (media.videoId && media.listId) return 'Video + Playlist';
  return 'Video';
}

export function getSavedIcon(media: MusicMedia): string {
  if (media.provider === 'spotify') return '🎵';
  if (media.listId && !media.videoId) return '📋';
  return '🔗';
}

export const SPOTIFY_HELPER_TEXT =
  'Spotify embeds may require an active Spotify web session and can still be preview-limited.';

export const MAX_LABEL_LENGTH = 60;

export function buildSpotifyShareUrl({ spotifyType, spotifyId }: Pick<ParsedMedia, 'spotifyType' | 'spotifyId'>): string | null {
  if (!spotifyType || !spotifyId) return null;
  return `https://open.spotify.com/${spotifyType}/${spotifyId}`;
}
