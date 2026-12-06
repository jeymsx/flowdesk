import { useState } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { useTagsStore } from '../../../store/tagsStore';
import ConfirmModal from '../../../components/ConfirmModal';
import BottomSheet from '../../../layout/BottomSheet';
import {
  toDateStr,
  getEventsForDay,
  truncateTitle,
  type AddEventHandler,
  type UpdateEventHandler,
  type DeleteEventHandler,
} from '../calendarUtils';
import { pushError } from '../../../store/uiStore';
import MobileDayAddForm from './MobileDayAddForm';
import MobileDayEventList from './MobileDayEventList';
import type { CalendarEvent } from '../../../types/domain';

// ── Day Detail Sheet ──────────────────────────────────────────────────────────

export interface MobileDayDetailSheetProps {
  open: boolean;
  onClose: () => void;
  selectedDate: Date | null;
  events: CalendarEvent[];
  onAdd: AddEventHandler;
  onDelete: DeleteEventHandler;
  onUpdate: UpdateEventHandler;
}

export default function MobileDayDetailSheet({ open, onClose, selectedDate, events, onAdd, onDelete, onUpdate }: MobileDayDetailSheetProps) {
  const [confirmEvt, setConfirmEvt] = useState<CalendarEvent | null>(null);
  const userId = useAuthStore((s) => s.user?.id);
  const tags = useTagsStore((s) => s.tags);
  const addTag = useTagsStore((s) => s.addTag);

  const dateStr = selectedDate ? toDateStr(selectedDate) : '';
  const dayEvents = selectedDate ? getEventsForDay(selectedDate, events) : [];

  const createTag = (name: string) => addTag(userId as string, name).catch(() => pushError("Couldn't create tag."));

  const dateLabel = selectedDate
    ? selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    : '';

  return (
    <>
      {confirmEvt && (
        <ConfirmModal
          title="Delete event?"
          message={`"${truncateTitle(confirmEvt.title)}" will be permanently deleted.`}
          confirmLabel="Delete"
          onConfirm={() => { onDelete(confirmEvt.id); setConfirmEvt(null); }}
          onCancel={() => setConfirmEvt(null)}
        />
      )}
      <BottomSheet open={open} onClose={onClose} label="Day events" maxHeight="80vh">
        <div className="px-5 pt-2 pb-4">
          {/* Date header */}
          <div className="mb-4">
            <p className="text-xs text-fg-subtle uppercase tracking-widest font-semibold">Selected</p>
            <p className="text-lg font-bold text-fg leading-tight">{dateLabel}</p>
          </div>

          {/* Add form */}
          <MobileDayAddForm dateStr={dateStr} tags={tags} onCreateTag={createTag} onAdd={onAdd} />

          {/* Events list */}
          <MobileDayEventList
            dayEvents={dayEvents}
            tags={tags}
            onCreateTag={createTag}
            onUpdate={onUpdate}
            onRequestDelete={setConfirmEvt}
          />
        </div>
      </BottomSheet>
    </>
  );
}
