import { useState, useRef, type Dispatch, type SetStateAction } from 'react';
import {
  parseYouTubeUrl,
  parseSpotifyUrl,
  autoLabel,
  buildSpotifyShareUrl,
  MAX_LABEL_LENGTH,
  type ParsedMedia,
  type InputHint,
} from './musicUtils';
import type { MusicMediaInput } from '../../types/domain';

interface UseCustomLinkFormParams {
  isYouTube: boolean;
  setMedia: (media: MusicMediaInput, autoplay?: boolean) => void;
  saveLink: (label: string, media: MusicMediaInput) => Promise<void>;
  pushError: (message: string) => void;
  setStationIdx: Dispatch<SetStateAction<number | null>>;
}

export interface CustomLinkForm {
  showCustomInput: boolean;
  customUrl: string;
  setCustomUrl: Dispatch<SetStateAction<string>>;
  customLabel: string;
  setCustomLabel: Dispatch<SetStateAction<string>>;
  saving: boolean;
  parsedInput: ParsedMedia;
  hasContent: boolean;
  isValidInput: boolean;
  inputHint: InputHint | null;
  closePopover: () => void;
  togglePopover: () => void;
  handlePlay: () => void;
  handleSaveAndPlay: () => Promise<void>;
}

/** State and handlers for the custom-link popover (paste a URL, play it or save it). */
export function useCustomLinkForm({
  isYouTube,
  setMedia,
  saveLink,
  pushError,
  setStationIdx,
}: UseCustomLinkFormParams): CustomLinkForm {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customUrl, setCustomUrl] = useState('');
  const [customLabel, setCustomLabel] = useState('');
  const [saving, setSaving] = useState(false);

  // Set when the popover closes, so an in-flight Save & Play stops instead of
  // saving and starting playback after the user dismissed it.
  const abortedRef = useRef(false);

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

  return {
    showCustomInput,
    customUrl,
    setCustomUrl,
    customLabel,
    setCustomLabel,
    saving,
    parsedInput,
    hasContent,
    isValidInput,
    inputHint,
    closePopover,
    togglePopover,
    handlePlay,
    handleSaveAndPlay,
  };
}
