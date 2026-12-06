import { useState, useEffect, useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useMusicStore } from '../../store/musicStore';
import { useUIStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';
import { STATIONS } from './stations';
import AnchoredPopover from './AnchoredPopover';
import { FOCUS_RING } from '../../components/ui/focus';
import { Button, Spinner } from '../../components/ui';
import type { MusicMedia, MusicProvider, SavedMusicLink } from '../../types/domain';

/** A pasted link, parsed: YouTube results set videoId/listId, Spotify ones spotifyType/spotifyId. */
interface ParsedMedia {
  provider: MusicProvider;
  videoId?: string | null;
  listId?: string | null;
  spotifyType?: string | null;
  spotifyId?: string | null;
}

interface InputHint {
  type: 'error' | 'ok';
  text: string;
}

function parseYouTubeUrl(url: string): ParsedMedia {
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

function parseSpotifyUrl(url: string): ParsedMedia {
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

function autoLabel(media: ParsedMedia): string {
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

function getSavedIcon(media: MusicMedia): string {
  if (media.provider === 'spotify') return '🎵';
  if (media.listId && !media.videoId) return '📋';
  return '🔗';
}

const SPOTIFY_HELPER_TEXT =
  'Spotify embeds may require an active Spotify web session and can still be preview-limited.';

const MAX_LABEL_LENGTH = 60;

function buildSpotifyShareUrl({ spotifyType, spotifyId }: Pick<ParsedMedia, 'spotifyType' | 'spotifyId'>): string | null {
  if (!spotifyType || !spotifyId) return null;
  return `https://open.spotify.com/${spotifyType}/${spotifyId}`;
}

export default function MusicWidget() {
  const {
    provider,
    setProvider,
    media,
    setMedia,
    clearMedia,
    setIframeSlot,
    savedLinks,
    saveLink,
    removeLink,
    nextTrack,
    prevTrack,
    loadSavedLinks,
  } = useMusicStore(
    useShallow((s) => ({
      provider: s.provider,
      setProvider: s.setProvider,
      media: s.media,
      setMedia: s.setMedia,
      clearMedia: s.clearMedia,
      setIframeSlot: s.setIframeSlot,
      savedLinks: s.savedLinks,
      saveLink: s.saveLink,
      removeLink: s.removeLink,
      nextTrack: s.nextTrack,
      prevTrack: s.prevTrack,
      loadSavedLinks: s.loadSavedLinks,
    }))
  );
  const pushError = useUIStore((s) => s.pushError);
  const user = useAuthStore((s) => s.user);

  // null = no station picked, -1 = custom link, otherwise an index into STATIONS.
  const [stationIdx, setStationIdx] = useState<number | null>(() => {
    const current = useMusicStore.getState().media;
    if (!current || current.provider !== 'youtube') return null;
    if (current.listId) return -1;
    const idx = STATIONS.findIndex((entry) => entry.id === current.videoId);
    return idx >= 0 ? idx : 0;
  });

  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customUrl, setCustomUrl] = useState('');
  const [customLabel, setCustomLabel] = useState('');
  const [saving, setSaving] = useState(false);

  const slotRef = useRef<HTMLDivElement>(null);
  const linkBtnRef = useRef<HTMLButtonElement>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);
  // Set when the popover closes, so an in-flight Save & Play stops instead of
  // saving and starting playback after the user dismissed it.
  const abortedRef = useRef(false);

  const isYouTube = provider === 'youtube';
  const savedLinksForProvider = savedLinks.filter((link) => link.media.provider === provider);

  useEffect(() => {
    setIframeSlot(slotRef.current);
    return () => setIframeSlot(null);
  }, [setIframeSlot]);

  useEffect(() => {
    loadSavedLinks(user?.id ?? null);
  }, [user?.id, loadSavedLinks]);

  useEffect(() => {
    if (!media) {
      if (provider === 'youtube') setStationIdx(null);
      return;
    }

    if (media.provider !== 'youtube') {
      setStationIdx(null);
      return;
    }

    if (media.listId) {
      setStationIdx(-1);
      return;
    }

    const idx = STATIONS.findIndex((entry) => entry.id === media.videoId);
    setStationIdx(idx >= 0 ? idx : 0);
  }, [media, provider]);

  const hasSaved = savedLinksForProvider.length > 0;
  const popoverHeight = (isYouTube ? 220 : 250) + (hasSaved ? Math.min(savedLinksForProvider.length * 52 + 36, 180) : 0);

  const closePopover = () => {
    abortedRef.current = true;
    setShowCustomInput(false);
    setCustomUrl('');
    setCustomLabel('');
    setSaving(false);
  };

  const togglePopover = () => {
    if (showCustomInput) { closePopover(); return; }
    abortedRef.current = false;
    setShowCustomInput(true);
  };

  const parsedInput: ParsedMedia = customUrl.trim()
    ? (isYouTube ? parseYouTubeUrl(customUrl) : parseSpotifyUrl(customUrl))
    : (isYouTube
      ? { provider: 'youtube', videoId: null, listId: null }
      : { provider: 'spotify', spotifyType: null, spotifyId: null });

  const hasContent = customUrl.trim().length > 0;
  const isValidInput = isYouTube
    ? !!(parsedInput.videoId || parsedInput.listId)
    : !!(parsedInput.spotifyType && parsedInput.spotifyId);

  const inputHint: InputHint | null = !hasContent
    ? null
    : !isValidInput
      ? { type: 'error', text: isYouTube ? 'Not a valid YouTube URL' : 'Not a valid Spotify link' }
      : isYouTube
        ? parsedInput.videoId && parsedInput.listId
          ? { type: 'ok', text: 'Video + playlist detected' }
          : parsedInput.listId
            ? { type: 'ok', text: 'Playlist detected' }
            : { type: 'ok', text: 'Video detected' }
        : { type: 'ok', text: `${parsedInput.spotifyType![0].toUpperCase()}${parsedInput.spotifyType!.slice(1)} detected` }; // isValidInput: spotifyType is set

  const handleProviderChange = (nextProvider: MusicProvider) => {
    if (nextProvider === provider) return;
    closePopover();
    setStationIdx(null);
    setProvider(nextProvider);
    clearMedia();
  };

  const handlePlay = () => {
    const nextMedia = isYouTube ? parseYouTubeUrl(customUrl) : parseSpotifyUrl(customUrl);
    const label = customLabel.trim() || autoLabel(nextMedia);

    if (isYouTube && !nextMedia.videoId && !nextMedia.listId) {
      pushError('Invalid YouTube URL — paste a video or playlist link');
      return;
    }
    if (!isYouTube && (!nextMedia.spotifyType || !nextMedia.spotifyId)) {
      pushError('Invalid Spotify URL — paste a track, album, playlist, or episode link');
      return;
    }

    setMedia({ ...nextMedia, label });
    if (isYouTube) setStationIdx(-1);
    closePopover();
  };

  const handleSaveAndPlay = async () => {
    const nextMedia = isYouTube ? parseYouTubeUrl(customUrl) : parseSpotifyUrl(customUrl);

    if (isYouTube && !nextMedia.videoId && !nextMedia.listId) {
      pushError('Invalid YouTube URL — paste a video or playlist link');
      return;
    }
    if (!isYouTube && (!nextMedia.spotifyType || !nextMedia.spotifyId)) {
      pushError('Invalid Spotify URL — paste a track, album, playlist, or episode link');
      return;
    }

    // Busy for the whole save (title lookup + DB insert) so the button can't
    // be double-clicked into duplicate rows.
    setSaving(true);
    try {
      let label = customLabel.trim();
      if (!label && isYouTube && nextMedia.videoId) {
        try {
          const res = await fetch(
            `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${nextMedia.videoId}&format=json`
          );
          if (res.ok) {
            // oEmbed response (external JSON): always carries a string title.
            const data = (await res.json()) as { title: string };
            label = data.title.trim().split(/\s+/).slice(0, 3).join(' ');
          }
        } catch {}
        if (abortedRef.current) return;
      }

      if (!label && !isYouTube) {
        const spotifyUrl = buildSpotifyShareUrl(nextMedia);
        if (spotifyUrl) {
          try {
            const res = await fetch(
              `https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyUrl)}`
            );
            if (res.ok) {
              const data = (await res.json()) as { title?: unknown }; // external JSON, checked below
              if (typeof data.title === 'string' && data.title.trim()) {
                label = data.title.trim().slice(0, MAX_LABEL_LENGTH);
              }
            }
          } catch {}
          if (abortedRef.current) return;
        }
      }

      const resolvedLabel = (label || autoLabel(nextMedia)).slice(0, MAX_LABEL_LENGTH);
      await saveLink(resolvedLabel, { ...nextMedia, label: resolvedLabel });
      if (abortedRef.current) return;
      setMedia({ ...nextMedia, label: resolvedLabel });
      if (isYouTube) setStationIdx(-1);
      closePopover();
    } finally {
      setSaving(false);
    }
  };

  const playLink = (link: SavedMusicLink) => {
    setMedia({ ...link.media, label: link.label });
    if (link.media.provider === 'youtube' && !link.media.listId) {
      const idx = STATIONS.findIndex((entry) => entry.id === link.media.videoId);
      setStationIdx(idx >= 0 ? idx : -1);
    } else {
      setStationIdx(link.media.provider === 'youtube' ? -1 : null);
    }
    closePopover();
  };

  const changeStation = (delta: number) => {
    const baseIdx = typeof stationIdx === 'number' && stationIdx >= 0 ? stationIdx : 0;
    const newIdx = baseIdx + delta;
    const clamped = ((newIdx % STATIONS.length) + STATIONS.length) % STATIONS.length;
    const station = STATIONS[clamped];
    setStationIdx(clamped);
    setMedia({ provider: 'youtube', videoId: station.id, listId: null, label: station.title });
  };

  const goToStation = (i: number) => {
    if (Number.isNaN(i)) return;
    setStationIdx(i);
    if (i !== -1) {
      const station = STATIONS[i];
      setMedia({ provider: 'youtube', videoId: station.id, listId: null, label: station.title });
    }
  };

  const isPlaylist = isYouTube && !!media?.listId;
  const isCustom = isYouTube && stationIdx === -1;
  const isIdle = isYouTube && stationIdx === null;
  const customEmoji = media?.provider === 'youtube' && media?.listId && !media?.videoId ? '📋' : '🔗';
  const linkTitle = isYouTube ? 'Custom YouTube URL or playlist' : 'Paste a Spotify track, album, or playlist';
  const atSaveLimit = savedLinksForProvider.length >= 5;

  return (
    <div className="h-full flex flex-col p-3 gap-3 overflow-hidden">
      <div className="flex items-center justify-between shrink-0 gap-2">
        <h3 className="font-semibold text-fg flex items-center gap-2 text-sm">
          <svg className="w-4 h-4 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true" focusable="false">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
          </svg>
          Music
        </h3>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center rounded-xl bg-surface-subtle p-0.5" role="group" aria-label="Music provider">
            {(['youtube', 'spotify'] as const).map((entry) => {
              const active = provider === entry;
              return (
                <button
                  key={entry}
                  type="button"
                  onClick={() => handleProviderChange(entry)}
                  aria-pressed={active}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING} ${
                    active
                      ? 'bg-surface text-fg shadow-sm'
                      : 'text-fg-muted hover:text-fg'
                  }`}
                >
                  {entry === 'youtube' ? 'YouTube' : 'Spotify'}
                </button>
              );
            })}
          </div>

          {isYouTube && (
            <select
              value={isIdle ? '' : (stationIdx as number) /* not idle: a station or -1 */}
              onChange={(e) => goToStation(Number(e.target.value))}
              aria-label="Station"
              className="text-xs font-medium text-fg-muted bg-transparent border-none rounded cursor-pointer hover:text-fg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
            >
              {isIdle && (
                <option value="" className="bg-surface text-fg">
                  Select
                </option>
              )}
              {isCustom && (
                <option value={-1} className="bg-surface text-fg">
                  {customEmoji} Custom
                </option>
              )}
              {STATIONS.map((station, idx) => (
                <option key={station.id} value={idx} className="bg-surface text-fg">
                  {station.emoji} {station.title}
                </option>
              ))}
            </select>
          )}

          <button
            ref={linkBtnRef}
            type="button"
            onClick={togglePopover}
            title={linkTitle}
            aria-label={linkTitle}
            aria-haspopup="dialog"
            aria-expanded={showCustomInput}
            className={`p-1 rounded-lg transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING} ${
              showCustomInput
                ? 'bg-accent-500/15 text-accent-fg'
                : 'text-fg-icon hover:text-fg-icon-hover hover:bg-surface-subtle'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </button>
        </div>
      </div>

      {showCustomInput && (
        <AnchoredPopover
          anchorRef={linkBtnRef}
          title={isYouTube ? 'Custom YouTube URL' : 'Spotify Link'}
          onClose={closePopover}
          estimatedHeight={popoverHeight}
          initialFocusRef={urlInputRef}
        >
          <div className="space-y-2">
            <div>
              <input
                ref={urlInputRef}
                type="text"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && isValidInput) handlePlay();
                }}
                aria-label={isYouTube ? 'YouTube URL' : 'Spotify link'}
                aria-invalid={inputHint?.type === 'error' || undefined}
                placeholder={isYouTube ? 'Paste a YouTube video or playlist URL…' : 'Paste a Spotify track, album, playlist, or episode link…'}
                className={`w-full px-3 py-2 bg-surface-muted border rounded-xl text-sm text-fg placeholder-fg-placeholder focus:outline-none focus:ring-2 transition-colors ${
                  inputHint?.type === 'error'
                    ? 'border-danger-subtle focus:ring-danger-subtle/20'
                    : inputHint?.type === 'ok'
                      ? 'border-accent-400 focus:ring-accent-500/20'
                      : 'border-line-strong focus:ring-accent-500/20'
                }`}
              />
              {inputHint && (
                <p aria-live="polite" className={`text-xs mt-1 font-medium ${inputHint.type === 'error' ? 'text-danger' : 'text-accent-fg'}`}>
                  {inputHint.text}
                </p>
              )}
              {!isYouTube && (
                <p className="text-xs mt-1 text-fg-subtle">
                  {SPOTIFY_HELPER_TEXT}
                </p>
              )}
            </div>

            {isValidInput && (
              <input
                type="text"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                aria-label="Label (optional)"
                maxLength={MAX_LABEL_LENGTH}
                placeholder={`Label (optional) — e.g. "${autoLabel(parsedInput)}"`}
                className="w-full px-3 py-2 bg-surface-muted border border-line-strong rounded-xl text-sm text-fg placeholder-fg-placeholder focus:outline-none focus:ring-2 focus:ring-accent-500/20 transition-colors"
              />
            )}

            <div className="flex gap-2">
              <Button size="md" onClick={handlePlay} disabled={!hasContent} className="flex-1">
                Play
              </Button>
              <button
                type="button"
                onClick={handleSaveAndPlay}
                disabled={!hasContent || saving || atSaveLimit}
                aria-busy={saving || undefined}
                title={atSaveLimit ? 'Max 5 saved links for this provider' : 'Save this link and play'}
                className={`px-3 py-2 text-sm font-medium bg-surface-subtle hover:bg-surface-strong disabled:opacity-50 text-fg-secondary rounded-xl transition-[background-color,transform] duration-150 ease-out enabled:active:scale-[0.97] ${FOCUS_RING} flex items-center gap-1.5`}
              >
                {saving ? (
                  <Spinner size="xs" tone="current" label="Saving" />
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                )}
                {atSaveLimit ? '5/5' : 'Save'}
              </button>
            </div>
          </div>

          {hasSaved && (
            <div className="mt-4 pt-3 border-t border-line-subtle">
              <p className="text-xs font-semibold uppercase tracking-widest text-fg-subtle mb-2">
                Saved {isYouTube ? 'YouTube' : 'Spotify'}
              </p>
              <div className="space-y-0.5 max-h-40 overflow-y-auto">
                {savedLinksForProvider.map((link) => (
                  <div
                    key={link.id}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-surface-muted group transition-colors"
                  >
                    <span className="text-sm shrink-0" aria-hidden="true">{getSavedIcon(link.media)}</span>
                    <span className="flex-1 text-xs font-medium text-fg-secondary truncate">
                      {link.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => playLink(link)}
                      title="Play"
                      aria-label={`Play ${link.label}`}
                      className={`opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 p-1 rounded text-accent-fg hover:bg-accent-500/10 transition-[opacity,background-color,color] ${FOCUS_RING}`}
                    >
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLink(link.id)}
                      title="Remove"
                      aria-label={`Remove ${link.label}`}
                      className={`opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 p-1 rounded text-fg-icon hover:text-danger hover:bg-danger-soft transition-[opacity,background-color,color] ${FOCUS_RING}`}
                    >
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </AnchoredPopover>
      )}

      <div
        ref={slotRef}
        className="flex-1 min-h-0 rounded-xl overflow-hidden bg-video flex items-center justify-center"
      >
        {!media && (
          <div className="text-center px-4">
            <svg className="w-8 h-8 text-video-icon mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
            <p className="text-xs font-medium text-video-fg">
              {isYouTube ? 'Select a station or paste a URL to start' : 'Paste a Spotify link to start an embed'}
            </p>
            {!isYouTube && (
              <p className="text-xs mt-1 text-video-fg">
                {SPOTIFY_HELPER_TEXT}
              </p>
            )}
          </div>
        )}
      </div>

      {isYouTube ? (
        <div className="flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => (isPlaylist ? prevTrack() : changeStation(-1))}
            className={`p-1.5 rounded-lg hover:bg-surface-subtle text-fg-muted hover:text-fg transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING}`}
            title={isPlaylist ? 'Previous in playlist' : 'Previous station'}
            aria-label={isPlaylist ? 'Previous in playlist' : 'Previous station'}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
            </svg>
          </button>

          <div className="flex gap-1.5 items-center">
            {STATIONS.map((station, idx) => (
              <button
                key={station.id}
                type="button"
                onClick={() => goToStation(idx)}
                title={station.title}
                aria-label={station.title}
                aria-current={idx === stationIdx || undefined}
                className={`rounded-full transition-[width,background-color] duration-200 ease-out ${FOCUS_RING} ${
                  idx === stationIdx
                    ? 'w-5 h-2 bg-accent-500'
                    : 'w-2 h-2 bg-line-heavy hover:bg-indicator-hover'
                }`}
              />
            ))}
            {isCustom && (
              <div className="w-5 h-2 rounded-full bg-accent-500/60" title="Custom" />
            )}
          </div>

          <button
            type="button"
            onClick={() => (isPlaylist ? nextTrack() : changeStation(1))}
            className={`p-1.5 rounded-lg hover:bg-surface-subtle text-fg-muted hover:text-fg transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING}`}
            title={isPlaylist ? 'Next in playlist' : 'Next station'}
            aria-label={isPlaylist ? 'Next in playlist' : 'Next station'}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
            </svg>
          </button>
        </div>
      ) : (
        <div className="shrink-0 rounded-xl border border-line bg-surface-well dark:bg-surface-well/60 px-3 py-2">
          <p className="text-xs font-semibold text-fg-secondary">Spotify embed mode</p>
          <p className="text-xs text-fg-neutral mt-1">
            Sign in to Spotify on the web for the best chance of full playback, but some embeds may still stay preview-limited.
          </p>
        </div>
      )}
    </div>
  );
}
