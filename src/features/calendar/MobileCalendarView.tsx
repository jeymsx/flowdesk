import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useEventsStore } from '../../store/eventsStore';
import { useTagsStore } from '../../store/tagsStore';
import { Spinner } from '../../components/ui';
import {
  DAY_LABELS,
  FOCUS_RING,
  PRESS,
  toDateStr,
  getMonthGrid,
  type AddEventHandler,
} from './calendarUtils';
import { pushError } from './mobile/mobileCalendarUtils';
import MobileDayDetailSheet from './mobile/MobileDayDetailSheet';
import MobileMonthGrid from './mobile/MobileMonthGrid';
import type { CalendarEventUpdate } from '../../types/domain';

// ── Main Mobile Calendar ──────────────────────────────────────────────────────

export default function MobileCalendarView() {
  const userId = useAuthStore((s) => s.user?.id);
  const allEvents = useEventsStore((s) => s.events);
  const loading = useEventsStore((s) => s.loading);
  const load = useEventsStore((s) => s.load);
  const addEvent = useEventsStore((s) => s.addEvent);
  const updateEvent = useEventsStore((s) => s.updateEvent);
  const deleteEvent = useEventsStore((s) => s.deleteEvent);
  const loadTags = useTagsStore((s) => s.load);

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => { load(userId); }, [userId, load]);
  useEffect(() => { if (userId) loadTags(userId); }, [userId, loadTags]);

  const monthStart = toDateStr(new Date(year, month, 1));
  const monthEnd = toDateStr(new Date(year, month + 1, 0));
  const events = allEvents.filter((e) => {
    const end = e.end_date || e.start_date;
    return e.start_date <= monthEnd && end >= monthStart;
  });

  const weeks = getMonthGrid(year, month);
  const monthLabel = new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();
  const prevMonth = () => { if (month === 0) { setYear(y => y - 1); setMonth(11); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setYear(y => y + 1); setMonth(0); } else setMonth(m => m + 1); };
  const goToday = () => { setYear(today.getFullYear()); setMonth(today.getMonth()); };

  // Cast: the old code passed userId through as-is; adding is only reachable signed in.
  const handleAdd: AddEventHandler = (title, startDate, endDate, color, description, tags = []) =>
    addEvent(userId as string, title, startDate, endDate, color, description, tags);

  const handleUpdate = (id: string, updates: CalendarEventUpdate) => updateEvent(id, updates);

  const handleDelete = async (id: string) => {
    try { await deleteEvent(id); } catch { pushError("Couldn't delete event."); }
  };

  return (
    <div className="h-full flex flex-col bg-surface overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 shrink-0 border-b border-line-subtle">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="text-lg font-bold text-fg">{monthLabel}</span>
        </div>
        <div className="flex items-center gap-1">
          {!isCurrentMonth && (
            <button
              type="button"
              onClick={goToday}
              className={`px-2 py-1 text-xs font-medium rounded-lg bg-accent-500/15 text-accent-fg hover:bg-accent-500/25 mr-1 ${PRESS} ${FOCUS_RING}`}
            >
              Today
            </button>
          )}
          <button type="button" onClick={prevMonth} aria-label="Previous month" className={`p-2 rounded-xl hover:bg-surface-subtle text-fg-neutral ${PRESS} ${FOCUS_RING}`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button type="button" onClick={nextMonth} aria-label="Next month" className={`p-2 rounded-xl hover:bg-surface-subtle text-fg-neutral ${PRESS} ${FOCUS_RING}`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 px-2 py-2 shrink-0 border-b border-line-subtle" aria-hidden="true">
        {DAY_LABELS.map((d) => (
          <div key={d} className="text-center text-xs font-bold text-fg-subtle uppercase tracking-wide">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : (
        <MobileMonthGrid
          weeks={weeks}
          events={events}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
      )}

      {/* Day detail bottom sheet */}
      <MobileDayDetailSheet
        key={selectedDate ? toDateStr(selectedDate) : 'none'}
        open={!!selectedDate}
        onClose={() => setSelectedDate(null)}
        selectedDate={selectedDate}
        events={allEvents}
        onAdd={handleAdd}
        onDelete={handleDelete}
        onUpdate={handleUpdate}
      />
    </div>
  );
}
