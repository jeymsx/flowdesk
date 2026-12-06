import { FOCUS_RING } from '../../components/ui/focus';
import Favicon from './Favicon';
import StarIcon from './StarIcon';
import RowActions from './RowActions';
import { getDomain, type BookmarkItemProps } from './bookmarkUtils';

export default function BookmarkRow({ b, isEditing, onStartEdit, onDelete, onToggleFavorite }: BookmarkItemProps) {
  return (
    <div className={`group flex items-start gap-2.5 px-2.5 py-2 rounded-lg transition-colors ${isEditing ? 'bg-accent-500/5' : 'hover:bg-surface-hover-soft'}`}>
      <div className="mt-0.5 shrink-0"><Favicon url={b.url} size={15} /></div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <a href={b.url} target="_blank" rel="noopener noreferrer"
            className={`text-xs font-medium text-fg-heading hover:text-accent-fg truncate rounded transition-colors ${FOCUS_RING}`}>
            {b.title || getDomain(b.url)}
          </a>
          {b.favorite && <StarIcon filled size="w-3 h-3" />}
        </div>
        <p className="text-xs text-fg-subtle truncate">{getDomain(b.url)}</p>
        {b.annotation && (
          <p className="text-xs text-fg-muted truncate mt-0.5 italic">{b.annotation}</p>
        )}
        {b.folder && (
          <span className="inline-block max-w-full truncate align-bottom text-xs px-1.5 py-0.5 mt-1 rounded-full bg-accent-500/10 text-accent-fg font-medium" title={b.folder}>
            {b.folder}
          </span>
        )}
      </div>
      <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity">
        <RowActions b={b} onStartEdit={onStartEdit} onDelete={onDelete} onToggleFavorite={onToggleFavorite} />
      </div>
    </div>
  );
}
