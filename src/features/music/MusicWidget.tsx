import { useEffect, useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';
import WidgetTitle from '../../components/ui/WidgetTitle';
import { useMusicStore } from '../../store/musicStore';
import { useUIStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';
import { STATIONS } from './stations';
import { FOCUS_RING } from '../../components/ui/focus';
import { SPOTIFY_HELPER_TEXT } from './musicUtils';
import { useStationPicker } from './useStationPicker';
import { useCustomLinkForm } from './useCustomLinkForm';
import ProviderTabs from './ProviderTabs';
import StationSelect from './StationSelect';
import CustomLinkPopover from './CustomLinkPopover';
import StationTransport from './StationTransport';
import type { MusicProvider, SavedMusicLink } from '../../types/domain';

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

  const slotRef = useRef<HTMLDivElement>(null);
  const linkBtnRef = useRef<HTMLButtonElement>(null);

  const isYouTube = provider === 'youtube';
  const savedLinksForProvider = savedLinks.filter((link) => link.media.provider === provider);

  useEffect(() => {
    setIframeSlot(slotRef.current);
    return () => setIframeSlot(null);
  }, [setIframeSlot]);

  useEffect(() => {
    loadSavedLinks(user?.id ?? null);
  }, [user?.id, loadSavedLinks]);

  // Called after the two effects above so effect order is unchanged.
  const { stationIdx, setStationIdx, changeStation, goToStation } = useStationPicker({ media, provider, setMedia });
  const form = useCustomLinkForm({ isYouTube, setMedia, saveLink, pushError, setStationIdx });
  const { showCustomInput, closePopover, togglePopover } = form;

  const hasSaved = savedLinksForProvider.length > 0;
  const popoverHeight = (isYouTube ? 220 : 250) + (hasSaved ? Math.min(savedLinksForProvider.length * 52 + 36, 180) : 0);

  const handleProviderChange = (nextProvider: MusicProvider) => {
    if (nextProvider === provider) return;
    closePopover();
    setStationIdx(null);
    setProvider(nextProvider);
    clearMedia();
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

  const isPlaylist = isYouTube && !!media?.listId;
  const isCustom = isYouTube && stationIdx === -1;
  const isIdle = isYouTube && stationIdx === null;
  const customEmoji = media?.provider === 'youtube' && media?.listId && !media?.videoId ? '📋' : '🔗';
  const linkTitle = isYouTube ? 'Custom YouTube URL or playlist' : 'Paste a Spotify track, album, or playlist';
  const atSaveLimit = savedLinksForProvider.length >= 5;

  return (
    <div className="h-full flex flex-col p-3 gap-3 overflow-hidden">
      <div className="flex items-center justify-between shrink-0 gap-2">
        <WidgetTitle>
          <svg className="w-4 h-4 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true" focusable="false">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
          </svg>
          Music
        </WidgetTitle>

        <div className="flex items-center gap-1.5">
          <ProviderTabs provider={provider} onProviderChange={handleProviderChange} />

          {isYouTube && (
            <StationSelect
              stationIdx={stationIdx}
              isIdle={isIdle}
              isCustom={isCustom}
              customEmoji={customEmoji}
              onStationChange={goToStation}
            />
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
        <CustomLinkPopover
          anchorRef={linkBtnRef}
          isYouTube={isYouTube}
          estimatedHeight={popoverHeight}
          form={form}
          atSaveLimit={atSaveLimit}
          savedLinks={savedLinksForProvider}
          onPlayLink={playLink}
          onRemoveLink={removeLink}
        />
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
        <StationTransport
          stationIdx={stationIdx}
          isPlaylist={isPlaylist}
          isCustom={isCustom}
          prevTrack={prevTrack}
          nextTrack={nextTrack}
          changeStation={changeStation}
          goToStation={goToStation}
        />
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
