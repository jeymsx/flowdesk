import { useEffect, useState } from 'react';
import { toDateStr } from '../lib/dates';

/**
 * Today's local date string (YYYY-MM-DD). Updates itself at local midnight,
 * so a widget left open overnight rolls over to the new day.
 */
export function useDayKey(): string {
  const [day, setDay] = useState(() => toDateStr(new Date()));
  useEffect(() => {
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const id = setTimeout(() => setDay(toDateStr(new Date())), nextMidnight.getTime() - now.getTime() + 1000);
    return () => clearTimeout(id);
  }, [day]);
  return day;
}
