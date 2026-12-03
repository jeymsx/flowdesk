// Shared date helpers and constants for the calendar and tasks features.
import { EVENT_COLORS } from '../../components/ui/colors';

export { EVENT_COLORS };

// Sunday first
export const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Shared interaction classes for buttons in these features.
export const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500';
// Filled buttons: offset the ring so it doesn't sit on the fill.
export const FOCUS_RING_OFFSET = `${FOCUS_RING} focus-visible:ring-offset-2 focus-visible:ring-offset-surface`;
export const PRESS =
  'transition-[color,background-color,border-color,transform] duration-150 ease-out enabled:active:scale-[0.97] motion-reduce:transform-none';
export const SWATCH_MOTION =
  'transition-transform duration-150 ease-out hover:scale-110 active:scale-[0.97] motion-reduce:transform-none';

export function toDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseLocal(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function isToday(d) {
  const t = new Date();
  return d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate();
}

// Sunday-first month grid
export function getMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();

  const cells = [];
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

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function getEventsForDay(date, events) {
  const d = toDateStr(date);
  return events.filter((evt) => {
    const s = evt.start_date;
    const e = evt.end_date || evt.start_date;
    return d >= s && d <= e;
  });
}

/** Shortens a user title for confirm-dialog messages. */
export function truncateTitle(title, max = 60) {
  if (!title) return '';
  return title.length > max ? `${title.slice(0, max).trimEnd()}…` : title;
}

/** Accessible name for a calendar day cell. */
export function dayCellLabel(date, count) {
  return `${date.toLocaleDateString('en-US', { dateStyle: 'full' })}, ${count} event${count !== 1 ? 's' : ''}`;
}
