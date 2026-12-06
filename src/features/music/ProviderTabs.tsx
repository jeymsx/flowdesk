import { FOCUS_RING } from '../../components/ui/focus';
import type { MusicProvider } from '../../types/domain';

interface ProviderTabsProps {
  provider: MusicProvider;
  onProviderChange: (provider: MusicProvider) => void;
}

/** YouTube / Spotify segmented toggle in the widget header. */
export default function ProviderTabs({ provider, onProviderChange }: ProviderTabsProps) {
  return (
    <div className="flex items-center rounded-xl bg-surface-subtle p-0.5" role="group" aria-label="Music provider">
      {(['youtube', 'spotify'] as const).map((entry) => {
        const active = provider === entry;
        return (
          <button
            key={entry}
            type="button"
            onClick={() => onProviderChange(entry)}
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
  );
}
