import { FOCUS_RING } from '../../components/ui/focus';
import StarIcon from './StarIcon';
import { PRESS, type RowActionsProps } from './bookmarkUtils';

// Star / edit / delete buttons shared by rows and cards.
export default function RowActions({ b, onStartEdit, onDelete, onToggleFavorite }: RowActionsProps) {
  return (
    <>
        <button type="button" onClick={() => onToggleFavorite(b.id, b.favorite)}
          className={`p-1 rounded ${PRESS} ${FOCUS_RING} ${b.favorite ? 'text-favorite' : 'text-fg-faint hover:text-favorite'}`}
          title={b.favorite ? 'Unstar' : 'Star'}
          aria-label={b.favorite ? 'Unstar bookmark' : 'Star bookmark'}
          aria-pressed={!!b.favorite}>
          <StarIcon filled={b.favorite} />
        </button>
        <button type="button" onClick={(e) => onStartEdit(b, e.currentTarget)} className={`p-1 text-fg-icon hover:text-accent-fg rounded ${PRESS} ${FOCUS_RING}`} title="Edit" aria-label="Edit bookmark">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button type="button" onClick={() => onDelete(b.id)} className={`p-1 text-fg-icon hover:text-danger rounded ${PRESS} ${FOCUS_RING}`} title="Delete" aria-label="Delete bookmark">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
    </>
  );
}
