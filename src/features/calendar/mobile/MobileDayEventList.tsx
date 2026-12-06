import { IconButton, DEFAULT_ITEM_COLOR } from '../../../components/ui';
import type { UpdateEventHandler } from '../calendarUtils';
import { useMobileEventEditor } from './useMobileEventEditor';
import MobileEventEditForm from './MobileEventEditForm';
import type { CalendarEvent, Tag } from '../../../types/domain';

export interface MobileDayEventListProps {
  dayEvents: CalendarEvent[];
  tags: Tag[];
  onCreateTag: (name: string) => unknown;
  onUpdate: UpdateEventHandler;
  onRequestDelete: (evt: CalendarEvent) => void;
}

/** The selected day's events in the mobile sheet, each with inline edit and delete. */
export default function MobileDayEventList({ dayEvents, tags, onCreateTag, onUpdate, onRequestDelete }: MobileDayEventListProps) {
  const editor = useMobileEventEditor(onUpdate);
  const { editingId, startEdit } = editor;

  return dayEvents.length === 0 ? (
    <p className="text-sm text-fg-subtle text-center py-4">No events on this day</p>
  ) : (
    <div className="space-y-3">
      {dayEvents.map((evt) => (
        <div key={evt.id} className="py-2 border-b border-line-subtle last:border-0">
          {editingId === evt.id ? (
            <MobileEventEditForm evt={evt} editor={editor} tags={tags} onCreateTag={onCreateTag} />
          ) : (
            <div className="flex items-start gap-3">
              <div className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: evt.color || DEFAULT_ITEM_COLOR }} aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium break-words [overflow-wrap:anywhere] ${evt.completed ? 'line-through text-fg-subtle' : 'text-fg'}`}>
                  {evt.title}
                </p>
                {evt.description && (
                  <p className="text-xs text-fg-subtle mt-0.5 break-words [overflow-wrap:anywhere]">{evt.description}</p>
                )}
                {evt.end_date && evt.end_date !== evt.start_date && (
                  <p className="text-xs text-fg-subtle mt-0.5">Until {evt.end_date}</p>
                )}
              </div>
              <div className="flex gap-1 shrink-0">
                <IconButton
                  label="Edit event"
                  title={false}
                  onClick={() => startEdit(evt)}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </IconButton>
                <IconButton
                  variant="danger"
                  label="Delete event"
                  title={false}
                  onClick={() => onRequestDelete(evt)}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </IconButton>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
