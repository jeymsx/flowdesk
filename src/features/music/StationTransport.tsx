import { FOCUS_RING } from '../../components/ui/focus';
import { STATIONS } from './stations';

interface StationTransportProps {
  /** null = no station picked, -1 = custom link, otherwise an index into STATIONS. */
  stationIdx: number | null;
  isPlaylist: boolean;
  isCustom: boolean;
  prevTrack: () => void;
  nextTrack: () => void;
  changeStation: (delta: number) => void;
  goToStation: (i: number) => void;
}

/** YouTube prev/next buttons with the station dots between them. */
export default function StationTransport({
  stationIdx,
  isPlaylist,
  isCustom,
  prevTrack,
  nextTrack,
  changeStation,
  goToStation,
}: StationTransportProps) {
  return (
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
  );
}
