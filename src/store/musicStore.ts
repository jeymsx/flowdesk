import { create } from 'zustand';
import {
  fetchMusicLinks,
  createMusicLink as createMusicLinkService,
  deleteMusicLink as deleteMusicLinkService,
} from '../services/musicLinks';
import { useUIStore } from './uiStore';
import type { MusicLinkRow, MusicMedia, MusicMediaInput, MusicProvider, SavedMusicLink } from '../types/domain';

const LS_KEY = 'fd_music_saved';
const DEFAULT_PROVIDER: MusicProvider = 'youtube';
const MAX_SAVED_LINKS_PER_PROVIDER = 5;

function loadSaved(): SavedMusicLink[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(LS_KEY) ?? 'null') ?? [];
    return Array.isArray(parsed)
      ? parsed.map(normalizeLocalLink).filter((link): link is SavedMusicLink => link !== null)
      : [];
  } catch {
    return [];
  }
}

// localStorage only ever holds guest (signed-out) links. A signed-in
// account's links live in the DB and are never written here, so they can't
// leak to the next person who uses this browser.
function persistSaved(links: SavedMusicLink[]) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(links)); } catch {}
}

function clearGuestLinks() {
  try { localStorage.removeItem(LS_KEY); } catch {}
}

function pushError(message: string) {
  useUIStore.getState().pushError(message);
}

function normalizeMedia(media: MusicMediaInput | null | undefined): MusicMedia | null {
  if (!media || typeof media !== 'object') return null;

  const provider: MusicProvider = media.provider || (media.spotifyId || media.spotifyType ? 'spotify' : 'youtube');
  return {
    provider,
    videoId: media.videoId || null,
    listId: media.listId || null,
    spotifyType: media.spotifyType || null,
    spotifyId: media.spotifyId || null,
    label: media.label || null,
  };
}

// Guest links come from localStorage, so their shape is not trusted.
function normalizeLocalLink(value: unknown): SavedMusicLink | null {
  if (!value || typeof value !== 'object') return null;
  const link = value as { id?: string; label?: string; media?: MusicMediaInput };
  const media = normalizeMedia(link.media);
  if (!media) return null;
  return {
    id: link.id || crypto.randomUUID(),
    label: link.label || 'Saved',
    media,
  };
}

// Rows whose media can't be normalised come back with media null and are dropped.
function normalizeRemoteLink(row: MusicLinkRow): { id: string; label: string; media: MusicMedia | null } {
  return {
    id: row.id,
    label: row.label,
    media: normalizeMedia({
      provider: row.provider,
      videoId: row.video_id,
      listId: row.list_id,
      spotifyType: row.spotify_type,
      spotifyId: row.spotify_id,
    }),
  };
}

function createLinkKey(link: SavedMusicLink): string {
  return [
    link.media?.provider || DEFAULT_PROVIDER,
    link.label?.trim().toLowerCase() || '',
    link.media?.videoId || '',
    link.media?.listId || '',
    link.media?.spotifyType || '',
    link.media?.spotifyId || '',
  ].join('|');
}

function dedupeLinks(links: SavedMusicLink[]): SavedMusicLink[] {
  const seen = new Set<string>();
  return links.filter((link) => {
    const key = createLinkKey(link);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function limitLinksPerProvider(links: SavedMusicLink[]): SavedMusicLink[] {
  const counts = new Map<MusicProvider, number>();
  return links.filter((link) => {
    const provider = link.media?.provider || DEFAULT_PROVIDER;
    const count = counts.get(provider) || 0;
    if (count >= MAX_SAVED_LINKS_PER_PROVIDER) return false;
    counts.set(provider, count + 1);
    return true;
  });
}

function mergeLinks(remoteLinks: SavedMusicLink[], localLinks: SavedMusicLink[]): SavedMusicLink[] {
  return limitLinksPerProvider(dedupeLinks([...remoteLinks, ...localLinks]));
}

function hasMedia(link: { id: string; label: string; media: MusicMedia | null }): link is SavedMusicLink {
  return link.media !== null;
}

// Mutable ref to the live <iframe> element; used for player postMessage commands.
export const musicIframeRef: { current: HTMLIFrameElement | null } = { current: null };

interface MusicState {
  provider: MusicProvider;
  media: MusicMedia | null;
  autoplay: boolean;
  savedLinks: SavedMusicLink[];
  loadingSavedLinks: boolean;
  _userId: string | null;
  _loaded: boolean;
  /** Where the widget wants the (portalled) player iframe to sit. */
  iframeSlot: HTMLElement | null;
  reset: () => void;
  setProvider: (provider: MusicProvider) => void;
  loadSavedLinks: (userId: string | null | undefined) => Promise<void>;
  setMedia: (media: MusicMediaInput, autoplay?: boolean) => void;
  clearMedia: () => void;
  setIframeSlot: (el: HTMLElement | null) => void;
  saveLink: (label: string, media: MusicMediaInput) => Promise<void>;
  removeLink: (id: string) => Promise<void>;
  nextTrack: () => void;
  prevTrack: () => void;
}

export const useMusicStore = create<MusicState>()((set, get) => ({
  provider: DEFAULT_PROVIDER,
  media: null,
  autoplay: false,
  savedLinks: loadSaved(),
  loadingSavedLinks: false,
  _userId: null,
  _loaded: false,
  iframeSlot: null,

  reset: () => set({
    provider: DEFAULT_PROVIDER,
    media: null,
    autoplay: false,
    savedLinks: loadSaved(),
    loadingSavedLinks: false,
    _userId: null,
    _loaded: false,
    iframeSlot: null,
  }),

  setProvider: (provider) => set({
    provider,
    media: null,
    autoplay: false,
  }),

  loadSavedLinks: async (userId) => {
    if (!userId) {
      set({
        savedLinks: loadSaved(),
        loadingSavedLinks: false,
        _userId: null,
        _loaded: true,
      });
      return;
    }

    // Also bail while a fetch for this user is in flight, so a second call
    // (StrictMode, remount) can't run the seeding loop twice.
    if (get()._userId === userId && (get()._loaded || get().loadingSavedLinks)) return;

    const localLinks = loadSaved();
    set({ loadingSavedLinks: true, _userId: userId });

    try {
      const remoteRows = await fetchMusicLinks(userId);
      let next = remoteRows.map(normalizeRemoteLink).filter(hasMedia);

      if (next.length === 0 && localLinks.length > 0) {
        const seededRows: SavedMusicLink[] = [];
        for (const link of localLinks) {
          const created = await createMusicLinkService(userId, link.label, link.media);
          const seeded = normalizeRemoteLink(created);
          if (hasMedia(seeded)) seededRows.push(seeded);
        }
        next = seededRows;
        clearGuestLinks();
      } else if (localLinks.length > 0) {
        const merged = mergeLinks(next, localLinks);
        const missingLocal = merged.filter(
          (link) => !next.some((remote) => createLinkKey(remote) === createLinkKey(link))
        );

        if (missingLocal.length > 0) {
          const createdRows: SavedMusicLink[] = [];
          for (const link of missingLocal) {
            const created = await createMusicLinkService(userId, link.label, link.media);
            const added = normalizeRemoteLink(created);
            if (hasMedia(added)) createdRows.push(added);
          }
          next = mergeLinks(next, createdRows);
        }
        clearGuestLinks();
      }

      set({ savedLinks: next, loadingSavedLinks: false, _loaded: true });
    } catch {
      pushError('Could not load saved links');
      set({ savedLinks: localLinks, loadingSavedLinks: false, _loaded: true });
    }
  },

  setMedia: (media, autoplay = true) => {
    const nextMedia = normalizeMedia(media);
    if (!nextMedia) return;
    set({ media: nextMedia, autoplay, provider: nextMedia.provider || DEFAULT_PROVIDER });
  },

  clearMedia: () => set({ media: null, autoplay: false }),
  setIframeSlot: (el) => set({ iframeSlot: el }),

  saveLink: async (label, media) => {
    const normalizedMedia = normalizeMedia(media);
    if (!normalizedMedia) return;

    const providerLinks = get().savedLinks.filter((link) => link.media.provider === normalizedMedia.provider);
    if (providerLinks.length >= MAX_SAVED_LINKS_PER_PROVIDER) return;

    const trimmedLabel = label.trim() || 'Saved';
    let link: SavedMusicLink = { id: crypto.randomUUID(), label: trimmedLabel, media: normalizedMedia };

    const userId = get()._userId;
    if (userId) {
      try {
        const created = await createMusicLinkService(userId, trimmedLabel, normalizedMedia);
        const saved = normalizeRemoteLink(created);
        if (hasMedia(saved)) link = saved;
      } catch {
        // Keep it for this session so it still plays, but tell the user it
        // didn't reach their account.
        pushError('Could not save link to your account');
      }
    }

    const next = [...get().savedLinks, link];
    if (!get()._userId) persistSaved(next);
    set({ savedLinks: next });
  },

  removeLink: async (id) => {
    const userId = get()._userId;
    if (userId) {
      try {
        await deleteMusicLinkService(id, userId);
      } catch {
        // The row still exists, so keep it in the list rather than have it
        // reappear on the next load.
        pushError('Could not remove link');
        return;
      }
    }

    const next = get().savedLinks.filter((link) => link.id !== id);
    if (!get()._userId) persistSaved(next);
    set({ savedLinks: next });
  },

  nextTrack: () => {
    const { media } = get();
    if (media?.provider !== 'youtube' || !media?.listId) return;
    musicIframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func: 'nextVideo', args: [] }),
      '*'
    );
  },

  prevTrack: () => {
    const { media } = get();
    if (media?.provider !== 'youtube' || !media?.listId) return;
    musicIframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func: 'previousVideo', args: [] }),
      '*'
    );
  },
}));
