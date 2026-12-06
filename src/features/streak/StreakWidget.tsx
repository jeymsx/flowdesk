import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useEventsStore } from '../../store/eventsStore';
import { useWidgetStore } from '../../store/widgetStore';
import { useGamificationStore, STREAK_MILESTONES } from '../../store/gamificationStore';
import { SkeletonBlock, SkeletonLine } from '../../components/Skeleton';
import type { CalendarEvent } from '../../types/domain';

const DAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const STATS_PANEL_ID = 'streak-stats-panel';

function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function shiftDate(dateStr: string, n: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return toDateStr(new Date(y, m - 1, d + n));
}

// Today's local date string; updates itself at local midnight so a widget
// left open overnight rolls over to the new day.
function useDayKey(): string {
  const [day, setDay] = useState(() => toDateStr(new Date()));
  useEffect(() => {
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const id = setTimeout(() => setDay(toDateStr(new Date())), nextMidnight.getTime() - now.getTime() + 1000);
    return () => clearTimeout(id);
  }, [day]);
  return day;
}

interface DayStat {
  date: string;
  dayInitial: string;
  completed: number;
  total: number;
  isToday: boolean;
}

interface StreakStats {
  streak: number;
  todayCompleted: number;
  todayTotal: number;
  last7: DayStat[];
  bestStreak: number;
  totalLast7: number;
  avgPerDay: string;
}

function computeStats(events: CalendarEvent[], today: string): StreakStats {
  const completedByDate: Record<string, number> = {};
  const totalByDate: Record<string, number> = {};

  for (const evt of events) {
    const d = evt.start_date;
    totalByDate[d] = (totalByDate[d] || 0) + 1;
    if (evt.completed) completedByDate[d] = (completedByDate[d] || 0) + 1;
  }

  // Current streak — if today has completions count it, else start from yesterday
  let streak = 0;
  let checkDate = completedByDate[today] ? today : shiftDate(today, -1);
  while (completedByDate[checkDate]) {
    streak++;
    checkDate = shiftDate(checkDate, -1);
  }

  // Best streak across all history
  const allDates = Object.keys(completedByDate).sort();
  let bestStreak = streak;
  let run = 0;
  let prev: string | null = null;
  for (const d of allDates) {
    run = prev && shiftDate(prev, 1) === d ? run + 1 : 1;
    if (run > bestStreak) bestStreak = run;
    prev = d;
  }

  // Last 7 days
  const last7 = Array.from({ length: 7 }, (_, i): DayStat => {
    const d = shiftDate(today, i - 6);
    const [y, mo, da] = d.split('-').map(Number);
    return {
      date: d,
      dayInitial: DAY_INITIALS[new Date(y, mo - 1, da).getDay()],
      completed: completedByDate[d] || 0,
      total: totalByDate[d] || 0,
      isToday: d === today,
    };
  });

  const todayCompleted = completedByDate[today] || 0;
  const todayTotal = totalByDate[today] || 0;
  const totalLast7 = last7.reduce((s, d) => s + d.completed, 0);
  const avgPerDay = (totalLast7 / 7).toFixed(1);

  return { streak, todayCompleted, todayTotal, last7, bestStreak, totalLast7, avgPerDay };
}

function StreakSkeleton() {
  return (
    <div className="h-full flex flex-col p-3 gap-3">
      <SkeletonLine className="h-4 w-28 shrink-0" />
      <div className="flex items-center justify-around py-1 shrink-0">
        <div className="flex flex-col items-center gap-1.5">
          <SkeletonBlock className="h-8 w-14 rounded-lg" />
          <SkeletonLine className="h-2.5 w-16" />
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <SkeletonBlock className="h-6 w-12 rounded-lg" />
          <SkeletonLine className="h-2.5 w-16" />
        </div>
      </div>
      <div className="shrink-0 space-y-1.5">
        <SkeletonBlock className="h-5 w-full rounded-full" />
        <SkeletonLine className="h-2.5 w-32 mx-auto" />
      </div>
      <div className="shrink-0 space-y-1.5">
        <SkeletonLine className="h-3 w-24" />
        <SkeletonBlock className="h-2 w-full rounded-full" />
      </div>
      <div className="flex gap-1 shrink-0">
        {Array.from({ length: 7 }).map((_, i) => (
          <SkeletonBlock key={i} className="flex-1 h-10 rounded-lg" />
        ))}
      </div>
      {/* Stats toggle row */}
      <div className="flex justify-between shrink-0">
        <SkeletonLine className="h-2.5 w-10" />
        <SkeletonLine className="h-3 w-3" />
      </div>
    </div>
  );
}

export default function StreakWidget() {
  const userId = useAuthStore((s) => s.user?.id);
  const events = useEventsStore((s) => s.events);
  const loading = useEventsStore((s) => s.loading);
  const load = useEventsStore((s) => s.load);
  const claimStreakMilestone = useGamificationStore((s) => s.claimStreakMilestone);
  const streakMilestonesClaimed = useGamificationStore((s) => s.streakMilestonesClaimed);
  const gamificationLoaded = useGamificationStore((s) => s.loaded);
  const today = useDayKey();

  useEffect(() => {
    if (userId) load(userId);
  }, [userId, load]);

  const [statsOpen, setStatsOpen] = useState(false);
  const setWidgetHeight = useWidgetStore((s) => s.setWidgetHeight);

  const toggleStats = () => {
    const next = !statsOpen;
    setStatsOpen(next);
    setWidgetHeight('streak-1', next ? 6 : 5);
  };
  const stats = useMemo(() => computeStats(events, today), [events, today]);

  // Claim milestone XP when streak hits milestones
  useEffect(() => {
    if (!gamificationLoaded) return;
    for (const { days } of STREAK_MILESTONES) {
      if (stats.streak >= days && !streakMilestonesClaimed.includes(days)) {
        claimStreakMilestone(days);
      }
    }
  }, [stats.streak, gamificationLoaded, streakMilestonesClaimed, claimStreakMilestone]);

  if (loading && events.length === 0) return <StreakSkeleton />;

  const { streak, todayCompleted, todayTotal, last7, bestStreak, totalLast7, avgPerDay } = stats;
  const todayProgress = todayTotal > 0 ? (todayCompleted / todayTotal) * 100 : 0;

  return (
    <div className="h-full flex flex-col p-3 gap-2 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <h3 className="font-semibold text-fg flex items-center gap-2 text-sm">
          <svg className="w-4 h-4 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true" focusable="false">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Consistency
        </h3>
      </div>

      {/* Current + best streak side by side */}
      <div className="flex items-center justify-around shrink-0 px-1">
        <div className="flex flex-col items-center">
          <div className="flex items-end gap-1">
            <span className="text-3xl font-extrabold tabular-nums text-accent-fg leading-none">{streak}</span>
            <span aria-hidden="true" className={`text-lg leading-none mb-0.5 ${streak === 0 ? 'opacity-30' : ''}`}>🔥</span>
          </div>
          <span className="text-xs text-fg-subtle mt-0.5">
            {streak === 0 ? 'no streak yet' : 'current streak'}
          </span>
        </div>
        <div className="w-px h-8 bg-surface-subtle shrink-0" aria-hidden="true" />
        <div className="flex flex-col items-center">
          <div className="flex items-end gap-1">
            <span className="text-xl font-extrabold tabular-nums text-fg-faint leading-none">{bestStreak}</span>
            <span aria-hidden="true" className="text-sm leading-none mb-0.5">🏆</span>
          </div>
          <span className="text-xs text-fg-subtle mt-0.5">personal best</span>
        </div>
      </div>

      {/* Milestone progress track */}
      <div className="shrink-0 px-0.5">
        <div className="flex items-center gap-1">
          {STREAK_MILESTONES.reduce<ReactElement[]>((acc, { days, label }, i) => {
            const reached = streak >= days;
            const nextDays = STREAK_MILESTONES[i + 1]?.days;
            const hint = reached ? `${label} unlocked!` : `${days - streak} more days to unlock`;
            acc.push(
              <div key={`dot-${days}`} className="flex flex-col items-center gap-0.5 shrink-0">
                <div
                  title={hint}
                  className={`w-7 h-7 rounded-full flex items-center justify-center ${
                    reached
                      ? 'bg-streak-milestone shadow-sm shadow-streak-milestone/40'
                      : 'bg-surface border-2 border-dashed border-line-heavy'
                  }`}
                >
                  <span className={`font-bold leading-none ${reached ? 'text-xs text-on-accent' : 'text-xs text-fg-subtle'}`}>
                    {days}
                  </span>
                  <span className="sr-only">{`-day milestone: ${hint}`}</span>
                </div>
                <span aria-hidden="true" className={`text-xs ${reached ? 'text-streak-milestone-fg' : 'text-fg-subtle'}`}>
                  {reached ? '🏅' : 'd'}
                </span>
              </div>
            );
            if (nextDays) {
              acc.push(
                <div key={`track-${days}`} className="flex-1 h-1 bg-surface-subtle rounded-full overflow-hidden" aria-hidden="true">
                  {reached && (
                    <div
                      className="h-full bg-accent-400 rounded-full transition-[width] duration-300 ease-out"
                      style={{ width: `${Math.min(100, (streak - days) / (nextDays - days) * 100)}%` }}
                    />
                  )}
                </div>
              );
            }
            return acc;
          }, [])}
        </div>
        {(() => {
          const next = STREAK_MILESTONES.find((m) => m.days > streak);
          if (!next) return <p className="text-xs text-streak-milestone-fg font-semibold text-center mt-1.5">All milestones unlocked! <span aria-hidden="true">🏆</span></p>;
          return (
            <p className="text-xs text-accent-fg font-semibold text-center mt-1.5">
              {next.days - streak} more day{next.days - streak !== 1 ? 's' : ''} to {next.days}-day badge <span aria-hidden="true">🏅</span>
            </p>
          );
        })()}
      </div>

      {/* At-risk warning */}
      {streak > 0 && todayCompleted === 0 && (
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-streak-risk-soft dark:bg-streak-risk-soft/10 shrink-0">
          <svg className="w-3.5 h-3.5 text-streak-risk shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span className="text-xs font-semibold text-streak-risk-fg">
            Streak at risk — complete a task to keep it!
          </span>
        </div>
      )}

      {/* Today's progress */}
      <div className="shrink-0">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">Today</span>
          <span className="text-xs font-semibold text-fg-secondary tabular-nums">
            {todayCompleted} / {todayTotal}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-surface-subtle overflow-hidden" aria-hidden="true">
          <div
            className="h-full rounded-full bg-accent-500 transition-[width] duration-300 ease-out"
            style={{ width: `${todayProgress}%` }}
          />
        </div>
        {todayTotal === 0 && (
          <p className="text-xs text-fg-subtle mt-1">No tasks scheduled today</p>
        )}
      </div>

      {/* Last 7 days */}
      <div className="shrink-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-fg-subtle mb-2">Last 7 Days</p>
        <div className="flex gap-1">
          {last7.map(({ date, dayInitial, completed, total, isToday }) => {
            const done = completed > 0;
            const hasTasks = total > 0;
            return (
              <div
                key={date}
                className={`flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-lg transition-colors ${
                  isToday ? 'ring-1 ring-accent-500/50' : ''
                } ${
                  done
                    ? 'bg-accent-500/15'
                    : hasTasks
                    ? 'bg-streak-miss/8 dark:bg-streak-miss/10'
                    : 'bg-surface-hover-soft'
                }`}
              >
                <span aria-hidden="true" className="text-xs font-semibold text-fg-subtle uppercase leading-none">
                  {dayInitial}
                </span>
                <span aria-hidden="true" className={`text-xs font-bold leading-none mt-0.5 ${
                  done
                    ? 'text-accent-fg'
                    : hasTasks
                    ? 'text-streak-miss-fg'
                    : 'text-streak-idle-fg'
                }`}>
                  {done ? '✔' : hasTasks ? '✖' : '·'}
                </span>
                <span className="sr-only">{`${date}: ${completed} of ${total} done`}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats — collapsible */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={toggleStats}
          aria-expanded={statsOpen}
          aria-controls={STATS_PANEL_ID}
          className="w-full flex items-center justify-between group rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-fg-subtle group-hover:text-fg-control transition-colors">
            Stats
          </p>
          <svg
            className={`w-3 h-3 text-fg-icon transition-transform duration-200 ease-out ${statsOpen ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        <div
          id={STATS_PANEL_ID}
          aria-hidden={!statsOpen}
          className="overflow-hidden transition-[max-height] duration-200 ease-out"
          style={{ maxHeight: statsOpen ? '120px' : '0px' }}
        >
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="bg-surface-muted dark:bg-surface-muted/60 rounded-lg p-2 text-center">
              <p className="text-lg font-extrabold text-fg tabular-nums leading-none">{bestStreak}</p>
              <p className="text-xs text-fg-subtle mt-1 font-medium leading-tight">Best<br/>Streak</p>
            </div>
            <div className="bg-surface-muted dark:bg-surface-muted/60 rounded-lg p-2 text-center">
              <p className="text-lg font-extrabold text-fg tabular-nums leading-none">{totalLast7}</p>
              <p className="text-xs text-fg-subtle mt-1 font-medium leading-tight">Last<br/>7 Days</p>
            </div>
            <div className="bg-surface-muted dark:bg-surface-muted/60 rounded-lg p-2 text-center">
              <p className="text-lg font-extrabold text-fg tabular-nums leading-none">{avgPerDay}</p>
              <p className="text-xs text-fg-subtle mt-1 font-medium leading-tight">Avg<br/>/ Day</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
