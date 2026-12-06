// Local-date helpers (YYYY-MM-DD in the user's timezone).

export function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function shiftDate(dateStr: string, n: number): string {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}

/**
 * Whether an item spanning start_date..end_date (inclusive; no end_date = one
 * day) overlaps the YYYY-MM-DD range from..to. With one date: occurs on that day.
 */
export function overlapsDates(
  item: { start_date: string; end_date?: string | null },
  from: string,
  to: string = from,
): boolean {
  const end = item.end_date || item.start_date;
  return item.start_date <= to && end >= from;
}

/** Consecutive days (ending today, or yesterday if today has none) with a completed event. */
export function computeStreak(events: ReadonlyArray<{ completed?: boolean | null; start_date: string }>): number {
  const completedDates = new Set(events.filter((e) => e.completed).map((e) => e.start_date));
  const today = toDateStr(new Date());
  let streak = 0;
  let d = completedDates.has(today) ? today : shiftDate(today, -1);
  while (completedDates.has(d)) { streak++; d = shiftDate(d, -1); }
  return streak;
}
