import { useEffect, useState, type ReactNode } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useMusicStore, musicIframeRef } from '../../store/musicStore';
import { useUIStore } from '../../store/uiStore';
import { STATIONS } from './stations';
import { MINI_PLAYER } from '../../components/ui/colors';
import { LAYERS } from '../../components/ui/layers';
import { EASE_OUT_CSS } from '../../components/ui/motion';
import type { MusicMedia } from '../../types/domain';

interface SlotRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

function buildSrc(media: MusicMedia, autoplay: boolean): string {
  if (media.provider === 'spotify') {
    return `https://open.spotify.com/embed/${media.spotifyType}/${media.spotifyId}?utm_source=generator`;
  }

  const ap = autoplay ? '&autoplay=1' : '';
  const base = 'rel=0&modestbranding=1&enablejsapi=1';
  if (media.videoId && media.listId) {
    return `https://www.youtube.com/embed/${media.videoId}?list=${media.listId}&${base}${ap}`;
  }
  if (media.listId) {
    return `https://www.youtube.com/embed/videoseries?list=${media.listId}&${base}${ap}`;
  }
  return `https://www.youtube.com/embed/${media.videoId}?loop=1&playlist=${media.videoId}&${base}${ap}`;
}

function getMediaKey(media: MusicMedia): string {
  if (media.provider === 'spotify') return `spotify:${media.spotifyType}:${media.spotifyId}`;
  return `youtube:${media.videoId || ''}:${media.listId || ''}`;
}

function getLabel(media: MusicMedia): string {
  if (media.provider === 'spotify') {
    const base = media.label || (media.spotifyType ? media.spotifyType[0].toUpperCase() + media.spotifyType.slice(1) : 'Spotify');
    return `🎵 ${base}`;
  }

  const station = !media.listId ? STATIONS.find((entry) => entry.id === media.videoId) : null;
  if (station) return `${station.emoji} ${station.title}`;
  if (media.listId && !media.videoId) return '📋 Playlist';
  return media.label || '🔗 Custom';
}

function getMetadata(media: MusicMedia): MediaMetadataInit {
  if (media.provider === 'spotify') {
    return {
      title: media.label || 'Spotify',
      artist: 'FlowDesk Music',
      artwork: [],
    };
  }

  const station = !media.listId ? STATIONS.find((entry) => entry.id === media.videoId) : null;
  const title = station ? station.title : media.listId ? 'Playlist' : media.label || 'Custom Video';
  const artwork = media.videoId
    ? [{ src: `https://i.ytimg.com/vi/${media.videoId}/hqdefault.jpg`, sizes: '480x360', type: 'image/jpeg' }]
    : [];

  return { title, artist: 'FlowDesk Music', artwork };
}

const MINI_W = 288;
const MINI_VH = 162;
const MINI_BAR = 44;
const MINI_H = MINI_VH + MINI_BAR;
const DUR = '0.25s';
const MINI_SHADOW = MINI_PLAYER.shadow;

// The mini player chrome is always dark (it floats over any theme), so these
// colors are intentionally theme-independent.
interface MiniBtnProps {
  onClick: () => void;
  title: string;
  children: ReactNode;
}

function MiniBtn({ onClick, title, children }: MiniBtnProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="flex items-center p-[5px] rounded-md text-white/45 hover:text-white/90 transition-[color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
    >
      <span aria-hidden="true" className="contents">{children}</span>
    </button>
  );
}

export default function MusicPlayer() {
  const { media, autoplay, iframeSlot, clearMedia, nextTrack, prevTrack } = useMusicStore(
    useShallow((s) => ({
      media: s.media,
      autoplay: s.autoplay,
      iframeSlot: s.iframeSlot,
      clearMedia: s.clearMedia,
      nextTrack: s.nextTrack,
      prevTrack: s.prevTrack,
    }))
  );
  const setMusicActive = useUIStore((s) => s.setMusicActive);

  const [slotRect, setSlotRect] = useState<SlotRect | null>(null);
  const [ww, setWW] = useState(() => window.innerWidth);
  const [wh, setWH] = useState(() => window.innerHeight);

  useEffect(() => { setMusicActive(!!media); }, [media, setMusicActive]);

  useEffect(() => {
    if (!('mediaSession' in navigator) || !media) return;

    const metadata = getMetadata(media);
    navigator.mediaSession.metadata = new MediaMetadata(metadata);

    if (media.provider === 'youtube') {
      const post = (func: string) =>
        musicIframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func, args: [] }),
          '*'
        );

      navigator.mediaSession.setActionHandler('play', () => post('playVideo'));
      navigator.mediaSession.setActionHandler('pause', () => post('pauseVideo'));
      navigator.mediaSession.setActionHandler('nexttrack', media.listId ? nextTrack : null);
      navigator.mediaSession.setActionHandler('previoustrack', media.listId ? prevTrack : null);
    } else {
      navigator.mediaSession.setActionHandler('play', null);
      navigator.mediaSession.setActionHandler('pause', null);
      navigator.mediaSession.setActionHandler('nexttrack', null);
      navigator.mediaSession.setActionHandler('previoustrack', null);
    }

    return () => {
      (['play', 'pause', 'nexttrack', 'previoustrack'] as const).forEach((action) =>
        navigator.mediaSession.setActionHandler(action, null)
      );
    };
  }, [media, nextTrack, prevTrack]);

  useEffect(() => {
    const update = () => {
      setWW(window.innerWidth);
      setWH(window.innerHeight);
    };
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    if (!iframeSlot) {
      setSlotRect(null);
      return;
    }

    let rafId: number | null = null;
    const update = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const rect = iframeSlot.getBoundingClientRect();
        setSlotRect({ left: rect.left, top: rect.top, width: rect.width, height: rect.height });
      });
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(iframeSlot);
    window.addEventListener('scroll', update, { passive: true, capture: true });
    window.addEventListener('resize', update, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [iframeSlot]);

  if (!media) return null;

  const isOverlay = !!slotRect;
  const isPlaylist = media.provider === 'youtube' && !!media.listId;
  const iframeKey = getMediaKey(media);
  const label = getLabel(media);

  const cLeft = isOverlay ? slotRect.left : ww - MINI_W - 24;
  const cTop = isOverlay ? slotRect.top : wh - MINI_H - 24;
  const cWidth = isOverlay ? slotRect.width : MINI_W;
  const cHeight = isOverlay ? slotRect.height : MINI_H;
  const videoH = isOverlay ? (slotRect?.height ?? 0) : MINI_VH;
  const barH = isOverlay ? 0 : MINI_BAR;

  return (
    <div
      style={{
        position: 'fixed',
        left: cLeft,
        top: cTop,
        width: cWidth,
        height: cHeight,
        zIndex: isOverlay ? LAYERS.raised : LAYERS.player,
        borderRadius: isOverlay ? '0.75rem' : '1rem',
        overflow: 'hidden',
        boxShadow: isOverlay ? 'none' : MINI_SHADOW,
        transition: isOverlay
          ? 'border-radius 0.25s, box-shadow 0.3s'
          : [
              `left ${DUR} ${EASE_OUT_CSS}`,
              `top ${DUR} ${EASE_OUT_CSS}`,
              `width ${DUR} ${EASE_OUT_CSS}`,
              `height ${DUR} ${EASE_OUT_CSS}`,
              'border-radius 0.25s',
              'box-shadow 0.3s',
            ].join(', '),
        pointerEvents: 'auto',
      }}
    >
      <div
        className="bg-black"
        style={{
          width: '100%',
          height: videoH,
          overflow: 'hidden',
          transition: isOverlay ? 'none' : `height ${DUR} ${EASE_OUT_CSS}`,
        }}
      >
        <iframe
          ref={(el) => { musicIframeRef.current = el; }}
          key={iframeKey}
          src={buildSrc(media, autoplay)}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          title="Music"
          style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
        />
      </div>

      <div
        className="bg-player/[0.97] border-t border-white/[0.06]"
        style={{
          height: barH,
          overflow: 'hidden',
          transition: isOverlay ? 'none' : `height ${DUR} ${EASE_OUT_CSS}`,
          backdropFilter: 'blur(20px)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 12px',
          gap: 8,
        }}
      >
        <span
          aria-hidden="true"
          className="w-1.5 h-1.5 rounded-full shrink-0 bg-accent-500 shadow-glow"
        />

        <span
          style={{
            flex: 1,
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.01em',
            color: MINI_PLAYER.title,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {label}
        </span>

        {isPlaylist && (
          <>
            <MiniBtn onClick={prevTrack} title="Previous">
              <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
              </svg>
            </MiniBtn>
            <MiniBtn onClick={nextTrack} title="Next">
              <svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
              </svg>
            </MiniBtn>
          </>
        )}

        <MiniBtn onClick={clearMedia} title="Stop music">
          <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </MiniBtn>
      </div>
    </div>
  );
}
