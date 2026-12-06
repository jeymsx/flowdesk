import { IconButton, DEFAULT_ITEM_COLOR } from '../../components/ui';
import { FOCUS_RING_OFFSET, truncateTitle } from '../calendar/calendarUtils';
import { formatDateRange, isOverdue } from './taskUtils';
import type { TaskDragHandlers } from './useTaskOrder';
import type { CalendarEvent, Tag } from '../../types/domain';

export interface TaskRowProps {
  evt: CalendarEvent;
  tagsMap: Map<string, Tag>;
  dragId: string | null;
  dragOverId: string | null;
  drag: TaskDragHandlers;
  deletingId: string | null;
  onToggleComplete: (id: string, current: boolean) => unknown;
  onEdit: (evt: CalendarEvent, btnEl?: HTMLElement | null) => void;
  onDelete: (id: string) => void;
}

/** One task: drag handle (incomplete only), checkbox, title/meta/tags, edit and delete. */
export default function TaskRow({ evt, tagsMap, dragId, dragOverId, drag, deletingId, onToggleComplete, onEdit, onDelete }: TaskRowProps) {
  const { handleDragStart, handleDragEnter, handleDragLeave, handleDragOver, handleDrop, handleDragEnd } = drag;
  const isDraggable = !evt.completed;
  const isBeingDragged = dragId === evt.id;
  const isDropTarget = dragOverId === evt.id && dragId !== evt.id;

  return (
    <div
      draggable={isDraggable}
      onDragStart={isDraggable ? (e) => handleDragStart(e, evt.id) : undefined}
      onDragEnter={isDraggable ? (e) => handleDragEnter(e, evt.id) : undefined}
      onDragLeave={isDraggable ? handleDragLeave : undefined}
      onDragOver={isDraggable ? handleDragOver : undefined}
      onDrop={isDraggable ? (e) => handleDrop(e, evt.id) : undefined}
      onDragEnd={isDraggable ? handleDragEnd : undefined}
      className={`px-2.5 py-2 rounded-xl border transition-[background-color,border-color,box-shadow,opacity,transform] duration-150 ease-out ${
        isBeingDragged
          ? 'opacity-40 scale-[0.98]'
          : isDropTarget
            ? 'border-accent-400 bg-accent-500/5 dark:bg-accent-500/10 shadow-sm'
            : evt.completed
              ? 'border-line-subtle dark:border-line-subtle/50 bg-surface-muted/50 dark:bg-surface-muted/20'
              : isOverdue(evt)
                ? 'border-overdue-line dark:border-overdue-line/30 bg-overdue-bg/50 dark:bg-overdue-bg/5'
                : 'border-line-subtle hover:border-line-strong'
      }`}
    >
      <div className="flex items-start gap-2">
        {/* Drag handle — only for incomplete tasks */}
        {!evt.completed ? (
          <div className="mt-1 shrink-0 cursor-grab active:cursor-grabbing text-fg-faint hover:text-fg-subtle transition-colors" aria-hidden="true">
            <svg className="w-3 h-3" viewBox="0 0 12 12" fill="currentColor">
              <circle cx="4" cy="2.5" r="1" />
              <circle cx="8" cy="2.5" r="1" />
              <circle cx="4" cy="6" r="1" />
              <circle cx="8" cy="6" r="1" />
              <circle cx="4" cy="9.5" r="1" />
              <circle cx="8" cy="9.5" r="1" />
            </svg>
          </div>
        ) : (
          <div className="w-3 shrink-0" />
        )}

        {/* Checkbox */}
        <button
          type="button"
          role="checkbox"
          aria-checked={!!evt.completed}
          aria-label={`Mark "${truncateTitle(evt.title)}" ${evt.completed ? 'incomplete' : 'complete'}`}
          onClick={() => onToggleComplete(evt.id, evt.completed)}
          className={`mt-0.5 w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${FOCUS_RING_OFFSET} ${
            evt.completed
              ? 'border-accent-500 bg-accent-500'
              : 'border-line-heavy hover:border-accent-400'
          }`}
        >
          {evt.completed && (
            <svg className="w-2.5 h-2.5 text-on-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        {/* Color dot */}
        <div
          className="w-2 h-2 rounded-full shrink-0 mt-1.5"
          style={{ backgroundColor: evt.color || DEFAULT_ITEM_COLOR, opacity: evt.completed ? 0.4 : 1 }}
          aria-hidden="true"
        />

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium leading-tight break-words [overflow-wrap:anywhere] ${
            evt.completed
              ? 'line-through text-fg-subtle'
              : 'text-fg'
          }`}>
            {evt.title}
          </p>
          {evt.description && !evt.completed && (
            <p className="text-xs text-fg-subtle mt-0.5 truncate">{evt.description}</p>
          )}
          <div className="flex items-center gap-1.5 mt-0.5">
            <p className={`text-xs ${evt.completed ? 'text-fg-subtle' : 'text-fg-subtle'}`}>
              {formatDateRange(evt)}
            </p>
            {isOverdue(evt) && (
              <span className="text-xs font-semibold uppercase tracking-wide text-danger-fg bg-overdue-badge dark:bg-overdue-badge/15 px-1.5 py-0.5 rounded-full leading-none">
                Overdue
              </span>
            )}
          </div>
          {evt.tags && evt.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {evt.tags.map((tagName) => {
                const c = tagsMap.get(tagName)?.color || DEFAULT_ITEM_COLOR;
                return (
                  <span
                    key={tagName}
                    title={tagName}
                    className={`max-w-[8rem] truncate text-xs font-semibold px-1.5 py-0.5 rounded-full leading-none ${
                      evt.completed ? 'bg-surface-subtle text-fg-subtle' : ''
                    }`}
                    style={evt.completed ? undefined : { backgroundColor: c + '22', color: c }}
                  >
                    {tagName}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-0.5 shrink-0">
          <IconButton
            size="sm"
            label="Edit task"
            title="Edit"
            onClick={(e) => onEdit(evt, e.currentTarget)}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </IconButton>
          <IconButton
            size="sm"
            variant="danger"
            label="Delete task"
            title="Delete"
            onClick={() => onDelete(evt.id)}
            disabled={deletingId === evt.id}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </IconButton>
        </div>
      </div>
    </div>
  );
}
