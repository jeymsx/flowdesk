import { useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useGamificationStore, CHALLENGE_POOL, getDailyChallengesForDate } from '../../store/gamificationStore';
import { useEventsStore } from '../../store/eventsStore';
import { toDateStr, computeStreak } from '../../lib/dates';

export default function DailyChallenges() {
  const { daily, completeChallenge, ensureToday, focusSessionsToday, loaded } = useGamificationStore(
    useShallow((s) => ({
      daily: s.daily,
      completeChallenge: s.completeChallenge,
      ensureToday: s.ensureToday,
      focusSessionsToday: s.focusSessionsToday,
      loaded: s.loaded,
    }))
  );
  const events = useEventsStore((s) => s.events);

  const today = toDateStr(new Date());
  const todayEvents = events.filter((e) => {
    const end = e.end_date || e.start_date;
    return e.start_date <= today && end >= today;
  });
  const tasksDoneToday = todayEvents.filter((e) => e.completed).length;
  const tasksTotalToday = todayEvents.length;
  const streak = computeStreak(events);

  // Auto-complete challenges when conditions are met.
  // `daily` is included so the guard `existing?.done` always reads the current
  // state and doesn't re-complete a challenge that was just marked done.
  useEffect(() => {
    if (!loaded || !daily) return;
    // App left open past midnight: roll over to today's challenges first.
    if (daily.date !== today) { ensureToday(); return; }
    const challengeState = { tasksDoneToday, tasksTotalToday, focusSessionsToday, streak };
    for (const c of getDailyChallengesForDate(today)) {
      const poolDef = CHALLENGE_POOL.find((p) => p.id === c.id);
      if (!poolDef) continue;
      const existing = daily.challenges.find((ch) => ch.id === c.id);
      if (existing?.done) continue;
      if (poolDef.check(challengeState)) {
        completeChallenge(c.id);
      }
    }
  }, [today, tasksDoneToday, tasksTotalToday, focusSessionsToday, streak, loaded, daily, completeChallenge, ensureToday]);

  if (!loaded || !daily) return null;

  const todayChallenges = getDailyChallengesForDate(today);
  const doneCount = daily.challenges.filter((c) => c.done).length;

  return (
    <div className="mt-2 border-t border-line-subtle pt-3 pb-1 px-2">
      <div className="flex items-center justify-between mb-2 px-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-fg-subtle flex items-center gap-1">
          <svg className="w-3 h-3 text-yellow-500" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
          Daily Challenges
        </p>
        <span className="text-[10px] font-semibold text-accent-500 tabular-nums">{doneCount}/3</span>
      </div>
      <ul className="space-y-1.5">
        {todayChallenges.map((c) => {
          const poolDef = CHALLENGE_POOL.find((p) => p.id === c.id);
          const storeChallenge = daily.challenges.find((ch) => ch.id === c.id);
          const done = storeChallenge?.done ?? false;
          return (
            <li
              key={c.id}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors ${
                done
                  ? 'bg-accent-500/8 dark:bg-accent-500/10'
                  : 'bg-surface-hover-soft'
              }`}
            >
              <div
                aria-hidden="true"
                className={`w-4 h-4 rounded-full shrink-0 flex items-center justify-center border ${
                  done
                    ? 'bg-accent-500 border-accent-500'
                    : 'border-line-heavy'
                }`}
              >
                {done && (
                  <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span className={`flex-1 min-w-0 text-[11px] font-medium leading-tight ${
                done ? 'text-fg-subtle line-through' : 'text-gray-600 dark:text-gray-300'
              }`}>
                {poolDef?.label ?? c.id}
                {done && <span className="sr-only"> (completed)</span>}
              </span>
              <span className={`text-[10px] font-bold shrink-0 tabular-nums ${done ? 'text-accent-500' : 'text-fg-icon'}`}>
                +{poolDef?.xp ?? 25}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
