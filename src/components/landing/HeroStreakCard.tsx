import { motion } from 'framer-motion';
import { DURATION, EASE_OUT } from '../ui/motion';
import { HERO_LAST7 } from './heroWidgetData';

// ── Hero Widget: Streak/Consistency (exact replica of StreakWidget) ──────────

export default function HeroStreakCard() {
  const currentStreak = 14;
  const bestStreak = 22;
  const milestones = [7, 30, 100];
  const nextMilestone = milestones.find((m) => m > currentStreak) ?? milestones[milestones.length - 1];
  const prevMilestone = [...milestones].reverse().find((m) => m <= currentStreak) ?? 0;
  const milestoneProgress = (currentStreak - prevMilestone) / (nextMilestone - prevMilestone);
  const daysToNext = nextMilestone - currentStreak;

  return (
    <div className="h-full bg-surface rounded-xl border border-line-subtle shadow-sm flex flex-col p-3 gap-2 overflow-hidden select-none">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <h3 className="font-semibold text-fg flex items-center gap-2 text-sm">
          <svg className="w-4 h-4 text-accent-fg shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Consistency
        </h3>
      </div>

      {/* Current + best streak side by side */}
      <div className="flex items-center justify-around shrink-0 px-1">
        <div className="flex flex-col items-center">
          <div className="flex items-end gap-1">
            <motion.span
              className="text-3xl font-extrabold tabular-nums text-accent-fg leading-none"
              initial={{ opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7, type: 'spring', stiffness: 220, damping: 14 }}
            >
              {currentStreak}
            </motion.span>
            <span className="text-lg leading-none mb-0.5" aria-hidden="true">🔥</span>
          </div>
          <span className="text-xs text-fg-subtle mt-0.5">current streak</span>
        </div>
        <div className="w-px h-8 bg-surface-subtle shrink-0" aria-hidden="true" />
        <div className="flex flex-col items-center">
          <div className="flex items-end gap-1">
            <span className="text-xl font-extrabold tabular-nums text-fg-faint leading-none">{bestStreak}</span>
            <span className="text-sm leading-none mb-0.5" aria-hidden="true">🏆</span>
          </div>
          <span className="text-xs text-fg-subtle mt-0.5">personal best</span>
        </div>
      </div>

      {/* Milestone progress track */}
      <div className="shrink-0 px-0.5">
        <div className="flex items-center gap-1" aria-hidden="true">
          {/* 7d — reached */}
          <div className="flex flex-col items-center gap-0.5 shrink-0">
            <div className="w-7 h-7 rounded-full bg-streak-milestone flex items-center justify-center shadow-sm shadow-streak-milestone/40">
              <span className="text-xs font-bold text-on-accent">7</span>
            </div>
            <span className="text-xs font-semibold text-streak-milestone-fg">🏅</span>
          </div>
          {/* Track 7 → 30 */}
          <div className="flex-1 h-1 bg-surface-subtle rounded-full overflow-hidden">
            <motion.div
              className="h-full w-full bg-accent-400 rounded-full origin-left"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: milestoneProgress }}
              transition={{ duration: DURATION.entrance, ease: EASE_OUT, delay: 0.6 }}
            />
          </div>
          {/* 30d — next target */}
          <div className="flex flex-col items-center gap-0.5 shrink-0">
            <div className="w-7 h-7 rounded-full bg-surface border-2 border-dashed border-line-heavy flex items-center justify-center">
              <span className="text-xs font-bold text-fg-subtle">30</span>
            </div>
            <span className="text-xs text-fg-subtle">d</span>
          </div>
          {/* Track 30 → 100 */}
          <div className="flex-1 h-1 bg-surface-subtle rounded-full" />
          {/* 100d — locked */}
          <div className="flex flex-col items-center gap-0.5 shrink-0">
            <div className="w-7 h-7 rounded-full bg-surface border-2 border-dashed border-line-strong flex items-center justify-center">
              <span className="text-xs font-bold text-fg-faint">100</span>
            </div>
            <span className="text-xs text-streak-idle-fg">d</span>
          </div>
        </div>
        <p className="text-xs text-accent-fg font-semibold text-center mt-1.5">
          {daysToNext} more days to 30-day badge <span aria-hidden="true">🏅</span>
        </p>
      </div>

      {/* Last 7 days */}
      <div className="shrink-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-fg-subtle mb-1.5">Last 7 Days</p>
        <div className="flex gap-1">
          {HERO_LAST7.map(({ day, done, hasTasks, isToday }, i) => (
            <div
              key={i}
              className={`flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-lg transition-colors ${
                isToday ? 'ring-1 ring-accent-500/50' : ''
              } ${
                done
                  ? 'bg-accent-500/15'
                  : hasTasks
                  ? 'bg-streak-miss/[0.08] dark:bg-streak-miss/10'
                  : 'bg-surface-hover-soft'
              }`}
            >
              <span className="text-xs font-semibold text-fg-subtle uppercase leading-none">{day}</span>
              <span className={`text-xs font-bold leading-none mt-0.5 ${
                done ? 'text-accent-fg' : hasTasks ? 'text-streak-miss-fg' : 'text-streak-idle-fg'
              }`} aria-hidden="true">
                {done ? '✔' : hasTasks ? '✖' : '·'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
