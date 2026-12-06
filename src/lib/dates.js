// @ts-check
// Local-date helpers (YYYY-MM-DD in the user's timezone).

export function toDateStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function shiftDate(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}

/** Consecutive days (ending today, or yesterday if today has none) with a completed event. */
export function computeStreak(events) {
  const completedDates = new Set(events.filter((e) => e.completed).map((e) => e.start_date));
  const today = toDateStr(new Date());
  let streak = 0;
  let d = completedDates.has(today) ? today : shiftDate(today, -1);
  while (completedDates.has(d)) { streak++; d = shiftDate(d, -1); }
  return streak;
}
