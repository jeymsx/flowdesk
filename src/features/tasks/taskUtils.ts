// Pure helpers and constants for TasksWidget.
import { useUIStore } from '../../store/uiStore';
import { toDateStr } from '../calendar/calendarUtils';
import type { CalendarEvent } from '../../types/domain';

export const pushError = (message: string) => useUIStore.getState().pushError(message);

export type TaskFilter = 'today' | 'upcoming' | 'past' | 'all';

export const FILTERS: { key: TaskFilter; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'past', label: 'Past' },
  { key: 'all', label: 'All' },
];

export const PAGE_SIZE = 10;
export const PAGINATED_FILTERS = new Set<TaskFilter>(['past', 'all']);

export function formatDateRange(evt: CalendarEvent): string {
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  const start = new Date(evt.start_date + 'T00:00:00');
  const label = start.toLocaleDateString('en-US', opts);
  if (evt.end_date && evt.end_date !== evt.start_date) {
    const end = new Date(evt.end_date + 'T00:00:00');
    return `${label} – ${end.toLocaleDateString('en-US', opts)}`;
  }
  return label;
}

export function isOverdue(evt: CalendarEvent): boolean {
  const today = toDateStr(new Date());
  return !evt.completed && (evt.end_date || evt.start_date) < today;
}

export function applyFilter(events: CalendarEvent[], filter: TaskFilter, dateOverride: string): CalendarEvent[] {
  if (dateOverride) {
    return events.filter((e) => {
      const end = e.end_date || e.start_date;
      return e.start_date <= dateOverride && end >= dateOverride;
    });
  }
  const today = toDateStr(new Date());
  switch (filter) {
    case 'today':
      return events.filter((e) => {
        const end = e.end_date || e.start_date;
        return e.start_date <= today && end >= today;
      });
    case 'upcoming':
      return events.filter((e) => e.start_date > today);
    case 'past':
      return events.filter((e) => (e.end_date || e.start_date) < today);
    default:
      return events;
  }
}
