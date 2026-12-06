import { useId } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useGamificationStore, computeLevel, getLevelTitle, CHALLENGE_POOL, getDailyChallengesForDate } from '../../store/gamificationStore';
import { useEventsStore } from '../../store/eventsStore';
import { toDateStr, shiftDate } from '../../lib/dates';
import { Modal, Button, IconButton, CloseIcon } from '../ui';

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface WeeklyRecapModalProps {
  onClose: () => void;
}

export default function WeeklyRecapModal({ onClose }: WeeklyRecapModalProps) {
  const { xp, daily, focusSessionsToday } = useGamificationStore(
    useShallow((s) => ({ xp: s.xp, daily: s.daily, focusSessionsToday: s.focusSessionsToday }))
  );
  const titleId = useId();
  const events = useEventsStore((s) => s.events);

  const today = toDateStr(new Date());
  const { level, xpInLevel, xpToNext } = computeLevel(xp);
  const levelTitle = getLevelTitle(level);

  // Last 7 days breakdown
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const date = shiftDate(today, i - 6);
    const [y, mo, da] = date.split('-').map(Number);
    const dayName = DAY_SHORT[new Date(y, mo - 1, da).getDay()];
    const dayEvents = events.filter((e) => {
      const end = e.end_date || e.start_date;
      return e.start_date <= date && end >= date;
    });
    const done = dayEvents.filter((e) => e.completed).length;
    const total = dayEvents.length;
    return { date, dayName, done, total, isToday: date === today };
  });

  const totalDoneWeek = last7.reduce((s, d) => s + d.done, 0);
  const maxDone = Math.max(...last7.map((d) => d.done), 1);
  const activeDays = last7.filter((d) => d.done > 0).length;

  // Compute streak
  const completedDates = new Set(events.filter((e) => e.completed).map((e) => e.start_date));
  let streak = 0;
  let checkDate = completedDates.has(today) ? today : shiftDate(today, -1);
  while (completedDates.has(checkDate)) { streak++; checkDate = shiftDate(checkDate, -1); }

  // Daily challenges progress
  const todayChallenges = getDailyChallengesForDate(today);
  const challengesDoneToday = daily
    ? daily.challenges.filter((c) => c.done).length
    : 0;

  return (
    <Modal onClose={onClose} labelledBy={titleId} zIndex="z-popover" className="max-w-sm !border-0">
        {/* Accent bar */}
        <div className="h-1 w-full bg-gradient-to-r from-accent-400 via-reward to-accent-600" aria-hidden="true" />

        <div className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 id={titleId} className="text-base font-bold text-fg">Weekly Recap</h3>
              <p className="text-xs text-fg-subtle mt-0.5">Last 7 days</p>
            </div>
            <IconButton label="Close weekly recap" onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </div>

          {/* Level + XP bar */}
          <div className="bg-surface-muted dark:bg-surface-muted/60 rounded-xl p-3 mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-accent-500/15 flex items-center justify-center" aria-hidden="true">
                  <svg className="w-4 h-4 text-accent-fg" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-fg leading-none">Level {level}</p>
                  <p className="text-xs text-fg-subtle">{levelTitle}</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-accent-fg tabular-nums">{xp.toLocaleString()} XP total</span>
            </div>
            <div className="h-1.5 rounded-full bg-surface-strong overflow-hidden">
              <div
                className="h-full rounded-full bg-accent-500 transition-[width] duration-200 ease-out"
                style={{ width: `${(xpInLevel / xpToNext) * 100}%` }}
              />
            </div>
            <p className="text-xs text-fg-subtle mt-1 text-right tabular-nums">
              {xpInLevel}/{xpToNext} XP to Level {level + 1}
            </p>
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="bg-surface-muted dark:bg-surface-muted/60 rounded-xl p-2.5 text-center">
              <p className="text-xl font-extrabold text-fg tabular-nums leading-none">{totalDoneWeek}</p>
              <p className="text-xs text-fg-subtle mt-1 font-medium">Tasks done</p>
            </div>
            <div className="bg-surface-muted dark:bg-surface-muted/60 rounded-xl p-2.5 text-center">
              <p className="text-xl font-extrabold text-fg tabular-nums leading-none">{streak}</p>
              <p className="text-xs text-fg-subtle mt-1 font-medium">Day streak</p>
            </div>
            <div className="bg-surface-muted dark:bg-surface-muted/60 rounded-xl p-2.5 text-center">
              <p className="text-xl font-extrabold text-fg tabular-nums leading-none">{activeDays}</p>
              <p className="text-xs text-fg-subtle mt-1 font-medium">Active days</p>
            </div>
          </div>

          {/* 7-day bar chart */}
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-fg-subtle mb-2">Tasks per day</p>
            <div className="flex items-end gap-1 h-16">
              {last7.map(({ date, dayName, done, isToday }) => (
                <div key={date} className="flex-1 flex flex-col items-center gap-1">
                  <div className="flex-1 w-full flex items-end justify-center">
                    <div
                      className={`w-full rounded-t-sm transition-[height] duration-200 ease-out ${
                        done > 0
                          ? isToday
                            ? 'bg-accent-500'
                            : 'bg-accent-500/50'
                          : 'bg-surface-subtle'
                      }`}
                      style={{ height: `${Math.max((done / maxDone) * 100, done === 0 ? 8 : 15)}%` }}
                    />
                  </div>
                  <span className={`text-xs font-semibold ${isToday ? 'text-accent-fg' : 'text-fg-subtle'}`}>
                    {dayName}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Today's challenges */}
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-fg-subtle mb-2">
              Today&apos;s challenges <span className="text-accent-fg">{challengesDoneToday}/{todayChallenges.length}</span>
            </p>
            <div className="flex gap-2">
              {todayChallenges.map((c) => {
                const done = daily?.challenges.find((ch) => ch.id === c.id)?.done ?? false;
                const poolDef = CHALLENGE_POOL.find((p) => p.id === c.id);
                return (
                  <div
                    key={c.id}
                    className={`flex-1 rounded-xl p-2 text-center ${
                      done ? 'bg-accent-500/10 border border-accent-500/20' : 'bg-surface-muted dark:bg-surface-muted/60'
                    }`}
                  >
                    <div aria-hidden="true" className={`text-base mb-0.5 ${done ? 'grayscale-0' : 'grayscale opacity-40'}`}>
                      {done ? '⭐' : '○'}
                    </div>
                    <p className={`text-xs font-medium leading-tight ${done ? 'text-accent-fg' : 'text-fg-subtle'}`}>
                      +{poolDef?.xp ?? 25} XP{done && <span className="sr-only"> (completed)</span>}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Focus sessions today */}
          {focusSessionsToday > 0 && (
            <div className="mb-4 flex items-center gap-2 px-3 py-2 bg-success-callout dark:bg-success-callout/10 rounded-xl">
              <svg className="w-4 h-4 text-success shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-xs font-medium text-success-callout-fg">
                {focusSessionsToday} focus session{focusSessionsToday !== 1 ? 's' : ''} completed today
              </p>
            </div>
          )}

          {/* CTA */}
          <Button className="w-full" onClick={onClose}>
            <span>Keep it up! <span aria-hidden="true">🚀</span></span>
          </Button>
        </div>
    </Modal>
  );
}
