import WidgetTitle from '../../components/ui/WidgetTitle';
import { IconButton } from '../../components/ui';
import { FOCUS_RING } from '../../components/ui/focus';
import { PRESS, type BookmarksView } from './bookmarkUtils';
import type { Dispatch, RefObject, SetStateAction } from 'react';

interface BookmarksHeaderProps {
  view: BookmarksView;
  onViewChange: (view: BookmarksView) => void;
  addBtnRef: RefObject<HTMLButtonElement>;
  showAdd: boolean;
  setShowAdd: Dispatch<SetStateAction<boolean>>;
}

/** Title row: list/card view toggles and the + (add bookmark) button. */
export default function BookmarksHeader({ view, onViewChange, addBtnRef, showAdd, setShowAdd }: BookmarksHeaderProps) {
  return (
    <div className="flex items-center justify-between px-3 pt-3 pb-2 shrink-0">
      <WidgetTitle>
        <svg className="w-4 h-4 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
        Bookmarks
      </WidgetTitle>
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => onViewChange('list')}
          className={`p-1 rounded ${PRESS} ${FOCUS_RING} ${view === 'list' ? 'text-accent-fg' : 'text-fg-icon hover:text-fg-control'}`}
          title="List view" aria-label="List view" aria-pressed={view === 'list'}>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
        </button>
        <button type="button" onClick={() => onViewChange('card')}
          className={`p-1 rounded ${PRESS} ${FOCUS_RING} ${view === 'card' ? 'text-accent-fg' : 'text-fg-icon hover:text-fg-control'}`}
          title="Card view" aria-label="Card view" aria-pressed={view === 'card'}>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
        </button>
        <IconButton
          ref={addBtnRef}
          size="sm"
          label="Add bookmark"
          aria-expanded={showAdd}
          onClick={() => setShowAdd((v) => !v)}
          className="ml-1"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </IconButton>
      </div>
    </div>
  );
}
