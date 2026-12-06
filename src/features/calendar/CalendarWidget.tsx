import { useState, useEffect, useCallback } from 'react';
import WidgetTitle from '../../components/ui/WidgetTitle';
import { useAuthStore } from '../../store/authStore';
import { useEventsStore } from '../../store/eventsStore';
import { useTagsStore } from '../../store/tagsStore';
import { useUIStore } from '../../store/uiStore';
import { Spinner } from '../../components/ui';
import {
  DAY_LABELS,
  FOCUS_RING,
  PRESS,
  toDateStr,
  getMonthGrid,
  getEventsForDay,
  type AddEventHandler,
} from './calendarUtils';
import { overlapsDates } from '../../lib/dates';
import { pushError } from '../../store/uiStore';
import CalendarDayPopover from './CalendarDayPopover';
import CalendarFullscreen from './CalendarFullscreen';
import CalendarGrid from './CalendarGrid';
import type { CalendarEventUpdate } from '../../types/domain';

// ── Main component ────────────────────────────────────────────────────────────

export default function CalendarWidget() {
  const userId = useAuthStore((s) => s.user?.id);
  const allEvents = useEventsStore((s) => s.events);
  const loading = useEventsStore((s) => s.loading);
  const load = useEventsStore((s) => s.load);
  const addEvent = useEventsStore((s) => s.addEvent);
  const storeUpdate = useEventsStore((s) => s.updateEvent);
  const storeDelete = useEventsStore((s) => s.deleteEvent);
  const loadTags = useTagsStore((s) => s.load);
  const setMobileTab = useUIStore((s) => s.setMobileTab);
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  // addingTo: { date, el } | null
  const [addingTo, setAddingTo] = useState<{ date: Date; el: HTMLElement } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => { load(userId); }, [userId, load]);
  useEffect(() => { if (userId) loadTags(userId); }, [userId, loadTags]);

  // Filter store events to the current month view
  const monthStart = toDateStr(new Date(year, month, 1));
  const monthEnd = toDateStr(new Date(year, month + 1, 0));
  const events = allEvents.filter((e) => overlapsDates(e, monthStart, monthEnd));

  const weeks = getMonthGrid(year, month);
  const monthLabel = new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Cast: the old code passed userId through as-is; adding is only reachable signed in.
  const handleAddEvent: AddEventHandler = (title, startDate, endDate, color, description, tags = []) =>
    addEvent(userId as string, title, startDate, endDate, color, description, tags);

  const handleUpdateEvent = (id: string, updates: CalendarEventUpdate) => storeUpdate(id, updates);

  const handleDelete = async (id: string) => {
    try { await storeDelete(id); } catch { pushError("Couldn't delete event."); }
  };

  const handleDayClick = (date: Date, el: HTMLElement) => setAddingTo({ date, el });
  // Stable so CalendarDayPopover's listeners don't re-register on every store change.
  const closePopover = useCallback(() => setAddingTo(null), []);
  const closeFullscreen = useCallback(() => setIsFullscreen(false), []);

  const now = new Date();
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const goToToday = () => { setYear(now.getFullYear()); setMonth(now.getMonth()); };
  const prevMonth = () => { if (month === 0) { setYear(y => y - 1); setMonth(11); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setYear(y => y + 1); setMonth(0); } else setMonth(m => m + 1); };

  return (
    <>
      {addingTo && (
        <CalendarDayPopover
          date={addingTo.date}
          anchorEl={addingTo.el}
          dayEvents={getEventsForDay(addingTo.date, allEvents)}
          onClose={closePopover}
          onAdd={handleAddEvent}
          onDelete={handleDelete}
        />
      )}

      {isFullscreen && (
        <CalendarFullscreen
          year={year}
          month={month}
          weeks={weeks}
          events={events}
          allEvents={allEvents}
          loading={loading}
          monthLabel={monthLabel}
          onPrev={prevMonth}
          onNext={nextMonth}
          onGoToToday={goToToday}
          onClose={closeFullscreen}
          onAddEvent={handleAddEvent}
          onDeleteEvent={handleDelete}
          onUpdateEvent={handleUpdateEvent}
        />
      )}

      <div className="h-full flex flex-col overflow-hidden relative select-none">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2 shrink-0">
          <WidgetTitle gap="gap-1.5">
            <svg className="w-4 h-4 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Calendar
          </WidgetTitle>
          <div className="flex items-center gap-0.5">
            <span className="text-xs font-medium text-fg-body mr-1">{monthLabel}</span>
            {!isCurrentMonth && (
              <button
                type="button"
                onClick={goToToday}
                className={`px-1.5 py-0.5 text-xs font-medium rounded bg-accent-500/15 text-accent-fg hover:bg-accent-500/25 mr-0.5 ${PRESS} ${FOCUS_RING}`}
              >
                Today
              </button>
            )}
            <button type="button" onClick={prevMonth} aria-label="Previous month" className={`p-1 rounded hover:bg-surface-subtle text-fg-neutral ${PRESS} ${FOCUS_RING}`}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <button type="button" onClick={nextMonth} aria-label="Next month" className={`p-1 rounded hover:bg-surface-subtle text-fg-neutral ${PRESS} ${FOCUS_RING}`}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (window.innerWidth <= 768) {
                  setMobileTab('calendar');
                } else {
                  setIsFullscreen(true);
                }
              }}
              className={`p-1 ml-0.5 rounded hover:bg-surface-subtle text-fg-icon hover:text-fg-icon-hover ${PRESS} ${FOCUS_RING}`}
              title="Expand calendar"
              aria-label="Expand calendar"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            </button>
          </div>
        </div>

        {/* Day labels */}
        <div className="grid grid-cols-7 px-2 shrink-0 border-b border-line-subtle py-1.5" aria-hidden="true">
          {DAY_LABELS.map((d) => (
            <div key={d} className="text-center text-xs font-bold text-fg-subtle uppercase tracking-wide">
              {d}
            </div>
          ))}
        </div>

        {/* Grid body */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <CalendarGrid
            weeks={weeks}
            events={events}
            onDayClick={handleDayClick}
          />
        )}
      </div>
    </>
  );
}
