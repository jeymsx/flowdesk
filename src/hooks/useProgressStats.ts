import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useEventsStore } from '../store/eventsStore';
import { useGamificationStore, computeLevel, getLevelTitle } from '../store/gamificationStore';
import { computeStreak, overlapsDates, toDateStr } from '../lib/dates';

/** XP / level, streak and today's task numbers (sidebar progress, profile sheet). */
export interface ProgressStats {
  xp: number;
  level: number;
  levelTitle: string;
  xpInLevel: number;
  xpToNext: number;
  streak: number;
  todayDone: number;
  todayTotal: number;
}

/** The signed-in user's progress, and whether gamification data has loaded. */
export function useProgressStats(): { stats: ProgressStats; gamLoaded: boolean } {
  const { xp, loaded: gamLoaded } = useGamificationStore(
    useShallow((s) => ({ xp: s.xp, loaded: s.loaded }))
  );
  const events = useEventsStore((s) => s.events);
  const { level, xpInLevel, xpToNext } = computeLevel(xp);
  const levelTitle = getLevelTitle(level);

  const today = toDateStr(new Date());
  const { todayDone, todayTotal, streak } = useMemo(() => {
    const todayEvts = events.filter((e) => overlapsDates(e, today));
    return {
      todayDone: todayEvts.filter((e) => e.completed).length,
      todayTotal: todayEvts.length,
      streak: computeStreak(events),
    };
  }, [events, today]);

  return { stats: { xp, level, levelTitle, xpInLevel, xpToNext, streak, todayDone, todayTotal }, gamLoaded };
}
