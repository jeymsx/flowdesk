import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DURATION, EASE_OUT } from '../ui/motion';
import { HERO_TASKS_DATA, TAG_COLORS } from './heroWidgetData';

// ── Hero Widget: Tasks (exact replica of TasksWidget) ───────────────────────

export default function HeroTasksCard() {
  const [tasks, setTasks] = useState(HERO_TASKS_DATA);

  useEffect(() => {
    const id = setTimeout(
      () => setTasks((p) => p.map((t) => (t.id === 3 ? { ...t, done: true } : t))),
      2800
    );
    return () => clearTimeout(id);
  }, []);

  const done = tasks.filter((t) => t.done).length;

  return (
    <div className="h-full bg-surface rounded-xl border border-line-subtle shadow-sm flex flex-col overflow-hidden select-none">
      {/* Header — matches TasksWidget */}
      <div className="flex items-center justify-between px-3 pt-3 pb-2 shrink-0">
        <h3 className="font-semibold text-fg flex items-center gap-2 text-sm">
          <svg className="w-4 h-4 text-accent-fg shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          Tasks
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold tabular-nums text-fg-subtle">{done}/{tasks.length} done</span>
          <div className="p-1 rounded-lg text-fg-icon" aria-hidden="true">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </div>
        </div>
      </div>

      {/* Filter pills — same as real widget */}
      <div className="flex items-center gap-1.5 px-3 pb-2 shrink-0" aria-hidden="true">
        {['Today', 'Upcoming', 'Past', 'All'].map((f) => (
          <span
            key={f}
            className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
              f === 'Today'
                ? 'bg-accent-500 text-on-accent'
                : 'bg-surface-subtle text-fg-muted'
            }`}
          >
            {f}
          </span>
        ))}
      </div>

      {/* Progress bar — same as real widget */}
      <div className="px-3 pb-2 shrink-0">
        <div className="h-1 w-full bg-surface-subtle rounded-full overflow-hidden">
          <motion.div
            className="h-full w-full bg-accent-500 rounded-full origin-left"
            initial={false}
            animate={{ scaleX: done / tasks.length }}
            transition={{ duration: DURATION.slow, ease: EASE_OUT }}
          />
        </div>
      </div>

      {/* Task list — same item structure as real widget */}
      <div className="flex-1 overflow-hidden px-2 pb-2 min-h-0 space-y-1">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`px-2.5 py-2 rounded-xl border transition-[background-color,border-color] duration-200 ease-out ${
              task.done
                ? 'border-line-subtle dark:border-line-subtle/50 bg-surface-muted/50 dark:bg-surface-muted/20'
                : 'border-line-subtle hover:border-line-strong'
            }`}
          >
            <div className="flex items-start gap-2">
              {/* Drag handle — same SVG as real */}
              {!task.done ? (
                <div className="mt-1 shrink-0 text-fg-faint" aria-hidden="true">
                  <svg className="w-3 h-3" viewBox="0 0 12 12" fill="currentColor">
                    <circle cx="4" cy="2.5" r="1" /><circle cx="8" cy="2.5" r="1" />
                    <circle cx="4" cy="6" r="1" /><circle cx="8" cy="6" r="1" />
                    <circle cx="4" cy="9.5" r="1" /><circle cx="8" cy="9.5" r="1" />
                  </svg>
                </div>
              ) : (
                <div className="w-3 shrink-0" />
              )}

              {/* Checkbox — same as real widget */}
              <motion.div
                className={`mt-0.5 w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-[background-color,border-color] duration-200 ease-out ${
                  task.done ? 'border-accent-500 bg-accent-500' : 'border-line-heavy'
                }`}
                animate={task.done ? { scale: [1, 1.3, 1] } : {}}
                transition={{ duration: DURATION.base }}
              >
                {task.done && (
                  <svg className="w-2.5 h-2.5 text-on-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </motion.div>

              {/* Color dot — same as real */}
              <div
                className="w-2 h-2 rounded-full shrink-0 mt-1.5"
                style={{ backgroundColor: task.color, opacity: task.done ? 0.4 : 1 }}
              />

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-medium leading-tight transition-colors duration-200 ease-out ${
                  task.done ? 'line-through text-fg-subtle' : 'text-fg'
                }`}>
                  {task.text}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-xs text-fg-subtle">{task.date}</span>
                  {task.tag && !task.done && (
                    <span
                      className="text-xs font-semibold px-1.5 py-0.5 rounded-full leading-none"
                      style={{ backgroundColor: TAG_COLORS[task.tag] + '22', color: `color-mix(in srgb, ${TAG_COLORS[task.tag]} 55%, rgb(var(--fg)))` }}
                    >
                      {task.tag}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tags footer — same as real */}
      <div className="shrink-0 border-t border-line-subtle">
        <div className="w-full flex items-center justify-between px-3 py-1.5">
          <div className="flex items-center gap-1.5">
            <svg className="w-3 h-3 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            <span className="text-xs font-semibold text-fg-subtle">Tags</span>
            <span className="text-xs text-fg-subtle">(2)</span>
          </div>
          <svg className="w-3 h-3 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );
}
