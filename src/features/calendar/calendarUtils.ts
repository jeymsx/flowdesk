// Shared date helpers and constants for the calendar and tasks features.
import { EVENT_COLORS } from '../../components/ui/colors';
import type { CalendarEvent, CalendarEventUpdate } from '../../types/domain';

export { EVENT_COLORS };

// Sunday first
export const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Shared interaction classes for buttons in these features.
export { FOCUS_RING, FOCUS_RING_OFFSET } from '../../components/ui/focus';
export const PRESS =
  'transition-[color,background-color,border-color,transform] duration-150 ease-out enabled:active:scale-[0.97] motion-reduce:transform-none';
export const SWATCH_MOTION =
  'transition-transform duration-150 ease-out hover:scale-110 active:scale-[0.97] motion-reduce:transform-none';

// Event callbacks the calendar views pass down to their panels and sheets.
export type AddEventHandler = (
  title: string,
  startDate: string,
  endDate: string | null,
  color: string,
  description: string,
  tags?: string[],
) => Promise<CalendarEvent>;
export type UpdateEventHandler = (id: string, updates: CalendarEventUpdate) => Promise<CalendarEvent>;
export type DeleteEventHandler = (id: string) => Promise<void>;

export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseLocal(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function isToday(d: Date): boolean {
  const t = new Date();
  return d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate();
}

/** One cell of the month grid; `current` is false for days of the adjacent months. */
export interface MonthGridCell {
  date: Date;
  current: boolean;
}

// Sunday-first month grid
export function getMonthGrid(year: number, month: number): MonthGridCell[][] {
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();

  const cells: MonthGridCell[] = [];
  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ date: new Date(year, month - 1, daysInPrev - i), current: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), current: true });
  }
  let nextDay = 1;
  while (cells.length % 7 !== 0) {
    cells.push({ date: new Date(year, month + 1, nextDay++), current: false });
  }

  const weeks: MonthGridCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function getEventsForDay<T extends Pick<CalendarEvent, 'start_date' | 'end_date'>>(date: Date, events: T[]): T[] {
  const d = toDateStr(date);
  return events.filter((evt) => {
    const s = evt.start_date;
    const e = evt.end_date || evt.start_date;
    return d >= s && d <= e;
  });
}

/** Shortens a user title for confirm-dialog messages. */
export function truncateTitle(title: string | null | undefined, max = 60): string {
  if (!title) return '';
  return title.length > max ? `${title.slice(0, max).trimEnd()}…` : title;
}

/** Accessible name for a calendar day cell. */
export function dayCellLabel(date: Date, count: number): string {
  return `${date.toLocaleDateString('en-US', { dateStyle: 'full' })}, ${count} event${count !== 1 ? 's' : ''}`;
}
