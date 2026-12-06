import { FOCUS_RING } from '../../components/ui/focus';
import Favicon from './Favicon';
import RowActions from './RowActions';
import { getDomain, type BookmarkItemProps } from './bookmarkUtils';

export default function BookmarkCard({ b, isEditing, onStartEdit, onDelete, onToggleFavorite }: BookmarkItemProps) {
  return (
    <div className={`group flex flex-col gap-2 p-3 rounded-xl border transition-[border-color,background-color,box-shadow] duration-150 ease-out ${isEditing ? 'border-accent-500/40 bg-accent-500/5' : 'bg-surface-raised dark:bg-surface-raised/60 border-line-soft dark:border-line-soft/60 hover:border-accent-500/40 hover:shadow-sm'}`}>
      <div className="flex items-start gap-2 min-w-0">
        <Favicon url={b.url} size={18} />
        <div className="flex-1 min-w-0">
          <a href={b.url} target="_blank" rel="noopener noreferrer"
            className={`text-xs font-semibold text-fg-heading hover:text-accent-fg line-clamp-2 leading-snug break-words [overflow-wrap:anywhere] rounded transition-colors block ${FOCUS_RING}`}>
            {b.title || getDomain(b.url)}
          </a>
          <p className="text-xs text-fg-subtle truncate mt-0.5">{getDomain(b.url)}</p>
        </div>
      </div>
      {b.annotation && (
        <p className="text-xs text-fg-muted line-clamp-2 italic leading-relaxed break-words [overflow-wrap:anywhere]">{b.annotation}</p>
      )}
      <div className="flex items-center justify-between pt-0.5">
        <div className="min-w-0">
          {b.folder
            ? <span className="inline-block max-w-full truncate align-bottom text-xs px-1.5 py-0.5 rounded-full bg-accent-500/10 text-accent-fg font-medium" title={b.folder}>{b.folder}</span>
            : <span />}
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <RowActions b={b} onStartEdit={onStartEdit} onDelete={onDelete} onToggleFavorite={onToggleFavorite} />
        </div>
      </div>
    </div>
  );
}
