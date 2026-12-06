import { useState, useRef, useId } from 'react';
import { createPortal } from 'react-dom';
import { useAuthStore } from '../../store/authStore';
import { useTagsStore } from '../../store/tagsStore';
import ConfirmModal from '../../components/ConfirmModal';
import { IconButton, Spinner } from '../../components/ui';
import { useDialog } from '../../hooks/useDialog';
import {
  DAY_LABELS,
  FOCUS_RING,
  PRESS,
  toDateStr,
  getEventsForDay,
  truncateTitle,
  type AddEventHandler,
  type UpdateEventHandler,
  type DeleteEventHandler,
  type MonthGridCell,
} from './calendarUtils';
import { pushError } from './calendarWidgetUtils';
import CalendarFullscreenGrid from './CalendarFullscreenGrid';
import CalendarFullscreenAddForm from './CalendarFullscreenAddForm';
import CalendarFullscreenEventList from './CalendarFullscreenEventList';
import type { CalendarEvent } from '../../types/domain';

// ── Fullscreen overlay (portal) ───────────────────────────────────────────────

export interface CalendarFullscreenProps {
  year: number;
  month: number;
  weeks: MonthGridCell[][];
  events: CalendarEvent[];
  allEvents: CalendarEvent[];
  loading: boolean;
  monthLabel: string;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  onGoToToday: () => void;
  onAddEvent: AddEventHandler;
  onDeleteEvent: DeleteEventHandler;
  onUpdateEvent: UpdateEventHandler;
}

export default function CalendarFullscreen({ year, month, weeks, events, allEvents, loading, monthLabel, onPrev, onNext, onClose, onGoToToday, onAddEvent, onDeleteEvent, onUpdateEvent }: CalendarFullscreenProps) {
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const userId = useAuthStore((s) => s.user?.id);
  const tags = useTagsStore((s) => s.tags);
  const addTag = useTagsStore((s) => s.addTag);
  const headingId = useId();

  // Delete confirm state
  const [confirmEvt, setConfirmEvt] = useState<CalendarEvent | null>(null);

  // Focus moves to the panel on open, Tab is trapped, Escape closes (the delete
  // confirm sits above it on the dialog stack), focus returns to the opener.
  useDialog(panelRef, { onClose, initialFocusRef: panelRef });

  const selectedDateStr = toDateStr(selectedDate);

  // Use every event (not just the visible month) so the side panel stays
  // correct after navigating away from the selected date's month.
  const dateEvents = getEventsForDay(selectedDate, allEvents);

  const createTag = (name: string) => addTag(userId as string, name).catch(() => pushError("Couldn't create tag."));

  const selectDate = (date: Date) => { setSelectedDate(date); titleInputRef.current?.focus(); };

  return createPortal(
    <>
      {confirmEvt && (
        <ConfirmModal
          title="Delete event?"
          message={`"${truncateTitle(confirmEvt.title)}" will be permanently deleted.`}
          confirmLabel="Delete"
          onConfirm={() => { onDeleteEvent(confirmEvt.id); setConfirmEvt(null); }}
          onCancel={() => setConfirmEvt(null)}
        />
      )}
    <div className="fixed inset-0 z-fullscreen bg-app flex items-center justify-center p-4" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        tabIndex={-1}
        className="w-full max-w-6xl h-full max-h-[92vh] flex bg-surface rounded-2xl border border-line shadow-2xl overflow-hidden focus:outline-none"
        onClick={e => e.stopPropagation()}
      >

        {/* ── Left: Calendar grid ── */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 shrink-0">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h2 id={headingId} className="text-xl font-bold text-fg">{monthLabel}</h2>
            </div>
            <div className="flex items-center gap-2">
              {!(year === new Date().getFullYear() && month === new Date().getMonth()) && (
                <button type="button" onClick={onGoToToday} className={`px-2.5 py-1 text-xs font-semibold rounded-full bg-accent-500/10 text-accent-fg hover:bg-accent-500/20 ${PRESS} ${FOCUS_RING}`}>
                  Today
                </button>
              )}
              <button type="button" onClick={onPrev} aria-label="Previous month" className={`p-1.5 rounded-lg hover:bg-surface-subtle text-fg-neutral ${PRESS} ${FOCUS_RING}`}>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button type="button" onClick={onNext} aria-label="Next month" className={`p-1.5 rounded-lg hover:bg-surface-subtle text-fg-neutral ${PRESS} ${FOCUS_RING}`}>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
              </button>
              <IconButton label="Close" title="Close (Esc)" onClick={onClose} className="ml-1">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </IconButton>
            </div>
          </div>

          {/* Day labels */}
          <div className="grid grid-cols-7 px-4 pb-2 shrink-0" aria-hidden="true">
            {DAY_LABELS.map((d) => (
              <div key={d} className="text-center text-xs font-bold text-fg-subtle uppercase tracking-widest">
                {d}
              </div>
            ))}
          </div>

          {/* Grid cells */}
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <Spinner size="lg" />
            </div>
          ) : (
            <CalendarFullscreenGrid
              weeks={weeks}
              events={events}
              selectedDateStr={selectedDateStr}
              onSelectDate={selectDate}
            />
          )}
        </div>

        {/* ── Right: Events panel ── */}
        <div className="w-72 shrink-0 border-l border-line-subtle flex flex-col overflow-hidden">
          {/* Panel header */}
          <div className="px-5 py-4 shrink-0 border-b border-line-subtle">
            <p className="text-xs text-fg-subtle uppercase tracking-widest font-semibold mb-1">Adding events for</p>
            <p className="text-base font-bold text-fg leading-tight">
              {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
            <p className="text-xs text-fg-subtle mt-0.5">Click a date to change</p>
          </div>

          {/* Add form */}
          <CalendarFullscreenAddForm
            selectedDateStr={selectedDateStr}
            titleInputRef={titleInputRef}
            tags={tags}
            onCreateTag={createTag}
            onAddEvent={onAddEvent}
          />

          {/* Events for selected date */}
          <CalendarFullscreenEventList
            dateEvents={dateEvents}
            tags={tags}
            onCreateTag={createTag}
            onUpdateEvent={onUpdateEvent}
            onRequestDelete={setConfirmEvt}
          />
        </div>
      </div>
    </div>
    </>,
    document.body
  );
}
