import { FOCUS_RING } from '../../components/ui/focus';
import { getSavedIcon } from './musicUtils';
import type { SavedMusicLink } from '../../types/domain';

interface SavedLinksListProps {
  links: SavedMusicLink[];
  isYouTube: boolean;
  onPlay: (link: SavedMusicLink) => void;
  onRemove: (id: string) => void;
}

/** The saved links for the current provider, shown under the custom-link form. */
export default function SavedLinksList({ links, isYouTube, onPlay, onRemove }: SavedLinksListProps) {
  return (
    <div className="mt-4 pt-3 border-t border-line-subtle">
      <p className="text-xs font-semibold uppercase tracking-widest text-fg-subtle mb-2">
        Saved {isYouTube ? 'YouTube' : 'Spotify'}
      </p>
      <div className="space-y-0.5 max-h-40 overflow-y-auto">
        {links.map((link) => (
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
              onClick={() => onPlay(link)}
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
              onClick={() => onRemove(link.id)}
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
  );
}
