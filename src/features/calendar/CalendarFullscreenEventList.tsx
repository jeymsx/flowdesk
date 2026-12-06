import { FOCUS_RING, PRESS, parseLocal, type UpdateEventHandler } from './calendarUtils';
import { useCalendarFullscreenEditor } from './useCalendarFullscreenEditor';
import CalendarFullscreenEventEditForm from './CalendarFullscreenEventEditForm';
import type { CalendarEvent, Tag } from '../../types/domain';

export interface CalendarFullscreenEventListProps {
  dateEvents: CalendarEvent[];
  tags: Tag[];
  onCreateTag: (name: string) => unknown;
  onUpdateEvent: UpdateEventHandler;
  onRequestDelete: (evt: CalendarEvent) => void;
}

/** Events for the selected date, each with inline edit and delete. */
export default function CalendarFullscreenEventList({ dateEvents, tags, onCreateTag, onUpdateEvent, onRequestDelete }: CalendarFullscreenEventListProps) {
  const editor = useCalendarFullscreenEditor(onUpdateEvent);
  const { editingId, startEdit } = editor;

  return (
    <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2">
      {dateEvents.length === 0 ? (
        <p className="text-sm text-fg-subtle text-center mt-6">No events on this day</p>
      ) : (
        dateEvents.map((evt) => (
          <div key={evt.id} className="py-2 border-b border-line-subtle last:border-0">
            {editingId === evt.id ? (
              /* ── Inline edit form ── */
              <CalendarFullscreenEventEditForm evt={evt} editor={editor} tags={tags} onCreateTag={onCreateTag} />
            ) : (
              /* ── Event display ── */
              <div className="flex items-start gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full mt-1 shrink-0" style={{ backgroundColor: evt.color ?? undefined }} aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-fg leading-tight break-words [overflow-wrap:anywhere]">{evt.title}</p>
                  {evt.description && (
                    <p className="text-xs text-fg-muted mt-0.5 break-words [overflow-wrap:anywhere]">{evt.description}</p>
                  )}
                  <p className="text-xs text-fg-subtle mt-0.5">
                    {parseLocal(evt.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    {evt.end_date && evt.end_date !== evt.start_date && (
                      <> – {parseLocal(evt.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</>
                    )}
                  </p>
                </div>
                <div className="flex gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(evt)}
                    className={`p-0.5 rounded hover:bg-surface-subtle text-fg-icon hover:text-fg-icon-hover ${PRESS} ${FOCUS_RING}`}
                    title="Edit"
                    aria-label="Edit event"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDelete(evt)}
                    className={`p-0.5 rounded hover:bg-danger-soft text-fg-icon hover:text-danger ${PRESS} ${FOCUS_RING}`}
                    title="Delete"
                    aria-label="Delete event"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
