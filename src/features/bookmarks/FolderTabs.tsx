import { FOCUS_RING } from '../../components/ui/focus';
import { PRESS } from './bookmarkUtils';

interface FolderTabsProps {
  folders: string[];
  currentFolder: string;
  onFolderChange: (folder: string) => void;
}

/** "All" plus one pill per folder; filters the bookmark list. */
export default function FolderTabs({ folders, currentFolder, onFolderChange }: FolderTabsProps) {
  return (
    <div className="flex items-center gap-1.5 px-3 pb-2 overflow-x-auto shrink-0 scrollbar-none">
      {['all', ...folders].map((f) => (
        <button type="button" key={f} onClick={() => onFolderChange(f)}
          aria-pressed={currentFolder === f}
          title={f === 'all' ? undefined : f}
          className={`shrink-0 max-w-[10rem] truncate px-2.5 py-0.5 rounded-full text-xs font-medium ${PRESS} ${FOCUS_RING} ${
            currentFolder === f
              ? 'bg-accent-500 text-on-accent'
              : 'bg-surface-subtle text-fg-muted hover:bg-surface-strong'
          }`}>
          {f === 'all' ? 'All' : f}
        </button>
      ))}
    </div>
  );
}
