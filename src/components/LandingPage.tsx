import { useState, useEffect, useRef, type MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { LATEST_RELEASE } from '../data/changelog';
import { DEMO_COLORS, BRAND } from './ui/colors';
import LogoIcon from './LogoIcon';
import { DURATION, EASE_OUT } from './ui/motion';
import { CONTAINER, GUTTER } from './ui/layout';

interface Feature {
  icon: string;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    title: 'Calendar',
    description: 'See the week at a glance. Click any day to add events, drag across dates for multi-day tasks. Know exactly what\'s coming — before it sneaks up on you.',
  },
  {
    icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
    title: 'Tasks',
    description: 'Drag to reorder. Filter by today, upcoming, or everything. Tag and color-code until it makes sense to your brain. A live progress bar shows how your day is going.',
  },
  {
    icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
    title: 'Notes',
    description: 'Write and it saves. No buttons, no friction. Capture the random thought, the meeting note, the thing you\'ll definitely forget in four minutes.',
  },
  {
    icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
    title: 'Focus Timer',
    description: 'Set the session length, start the ring, do the work. Pomodoro-style with a live visual countdown. Your sessions, your breaks, your rhythm.',
  },
  {
    icon: 'M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z',
    title: 'Bookmarks',
    description: 'Stop losing links in a sea of open tabs. Save them with notes, star the ones you use daily, and they float right to the top. Actually organized.',
  },
  {
    icon: 'M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2',
    title: 'Milestones',
    description: 'Big goals need a home too. Set a deadline, log progress, watch the bar fill. Keep the long game in sight while you handle what\'s in front of you.',
  },
  {
    icon: 'M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3',
    title: 'Music',
    description: 'Drop in a YouTube link or pick a curated playlist. Right there in your workspace. No new tab, no distractions, just the right vibe.',
  },
  {
    icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z',
    title: 'Tags',
    description: 'Create your tag library once. Reuse it everywhere — tasks, calendar events, sidebar. No re-entering. No inconsistency. Just click and go.',
  },
];

const GAMIFICATION_FEATURES = [
  {
    icon: '⚡',
    title: 'XP & Levels',
    description: 'Check off a task? XP. Finish a session? XP. Hit a milestone? Big XP. Level up, unlock titles, and watch the number go up. Turns out that\'s pretty addictive.',
  },
  {
    icon: '🎯',
    title: 'Daily Challenges',
    description: 'Three fresh challenges drop every day. Complete tasks, run sessions, protect your streak. Knock them all out for a bonus XP haul.',
  },
  {
    icon: '🔥',
    title: 'Streak Milestones',
    description: '7 days. 30 days. 100 days. Hit the milestones, unlock badges, earn bonus XP. And if you\'re about to lose your streak? FlowDesk will tell you before it\'s too late.',
  },
  {
    icon: '🏆',
    title: 'Leaderboard',
    description: 'See where you rank against everyone else. Stay consistent, earn XP, climb the board. Bragging rights are absolutely part of the deal.',
  },
];

const PRINCIPLES = [
  {
    title: 'Your layout, your rules',
    description: 'Drag anything. Resize everything. Lock it when it\'s perfect. Save multiple layouts and switch between them in one click. No two dashboards look the same.',
  },
  {
    title: 'One account, every device',
    description: 'Sign in anywhere and pick up exactly where you left off. Phone, laptop, tablet — it\'s all there, always in sync.',
  },
  {
    title: 'No browser tab required',
    description: 'FlowDesk is a PWA. Install it to your desktop or home screen and it just lives there — ready when you are, no tab required.',
  },
];

// ── Animation variants ──────────────────────────────────────────────────────


const FOCUS_NO_OFFSET = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500';
const FOCUS = `${FOCUS_NO_OFFSET} focus-visible:ring-offset-2 focus-visible:ring-offset-canvas`;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE_OUT } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const widgetEnter: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.97 },
  visible: (i: number) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { duration: DURATION.slow, delay: i * 0.07 + 0.38, ease: EASE_OUT },
  }),
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function fmtSecs(s: number): string {
  return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
}

// ── Analog clock math (identical to real ClockWidget) ──────────────────────

function handPoint(deg: number, length: number, cx = 100, cy = 100): { x: number; y: number } {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + length * Math.cos(rad), y: cy + length * Math.sin(rad) };
}

interface MiniAnalogClockProps {
  hours: number;
  minutes: number;
  seconds: number;
}

function MiniAnalogClock({ hours, minutes, seconds }: MiniAnalogClockProps) {
  const hourDeg = (hours % 12) * 30 + minutes * 0.5 + seconds * (0.5 / 60);
  const minDeg = minutes * 6 + seconds * 0.1;
  const secDeg = seconds * 6;
  const hour = handPoint(hourDeg, 52);
  const min = handPoint(minDeg, 68);
  const sec = handPoint(secDeg, 72);
  const secTail = handPoint(secDeg + 180, 18);
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <circle cx={100} cy={100} r={92} fill="none" stroke="currentColor" strokeWidth={1.5} className="text-surface-subtle" />
      {Array.from({ length: 12 }, (_, i) => {
        const p1 = handPoint(i * 30, 86);
        const p2 = handPoint(i * 30, 76);
        return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" className="text-fg-subtle" />;
      })}
      {Array.from({ length: 60 }, (_, i) => {
        if (i % 5 === 0) return null;
        const p1 = handPoint(i * 6, 86);
        const p2 = handPoint(i * 6, 82);
        return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="currentColor" strokeWidth={1} strokeLinecap="round" className="text-surface-strong" />;
      })}
      <line x1={100} y1={100} x2={hour.x} y2={hour.y} stroke="currentColor" strokeWidth={5} strokeLinecap="round" className="text-clock-hand" />
      <line x1={100} y1={100} x2={min.x} y2={min.y} stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" className="text-clock-hand-minute" />
      <line x1={secTail.x} y1={secTail.y} x2={sec.x} y2={sec.y} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" className="text-accent-fg" />
      <circle cx={100} cy={100} r={5} fill="currentColor" className="text-clock-hand" />
      <circle cx={100} cy={100} r={2.5} fill="currentColor" className="text-accent-fg" />
    </svg>
  );
}

// ── Hero Widget: Focus Timer (exact replica of FocusWidget) ─────────────────

type HeroPresetKey = '25' | '50' | '90' | 'c';

interface HeroPreset {
  key: HeroPresetKey;
  label: string;
  sub: string;
  totalSecs: number;
}

const HERO_PRESETS: HeroPreset[] = [
  { key: '25', label: 'Sprint',      sub: '25 / 5 min',   totalSecs: 25 * 60 },
  { key: '50', label: 'Deep Work',   sub: '50 / 10 min',  totalSecs: 50 * 60 },
  { key: '90', label: 'Flow State',  sub: '90 / 15 min',  totalSecs: 90 * 60 },
  { key: 'c',  label: 'Custom',      sub: 'Set your own', totalSecs: 25 * 60 },
];

function HeroFocusCard() {
  const [activeKey, setActiveKey] = useState<HeroPresetKey>('25');
  const [running, setRunning] = useState(true);
  const [t, setT] = useState(Math.floor(25 * 60 * 0.58)); // Sprint: ~14:30 remaining

  // Every HeroPresetKey has an entry in HERO_PRESETS, so find() always matches.
  const preset = HERO_PRESETS.find((p) => p.key === activeKey)!;

  const handlePreset = (key: HeroPresetKey) => {
    setActiveKey(key);
    const p = HERO_PRESETS.find((x) => x.key === key)!;
    setT(Math.floor(p.totalSecs * 0.58));
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setT((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  const total = preset.totalSecs;
  const r = 54;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(1, (total - t) / total);

  return (
    <div className="h-full bg-surface rounded-xl border border-line-subtle shadow-sm flex flex-col p-4 select-none overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        <h3 className="font-semibold text-fg flex items-center gap-2 text-sm">
          <svg className="w-4 h-4 text-accent-fg shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Focus Timer
        </h3>
        <span className="px-1.5 py-0.5 text-xs font-semibold rounded-lg bg-accent-500/15 text-accent-fg">Auto break</span>
      </div>

      {/* Mode selector — named presets with ratios */}
      <div className="grid grid-cols-4 gap-1 mb-3 shrink-0">
        {HERO_PRESETS.map(({ key, label, sub }) => (
          <button
            key={key}
            type="button"
            onClick={() => handlePreset(key)}
            aria-pressed={activeKey === key}
            className={`flex flex-col items-center py-1.5 px-0.5 rounded-lg transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_NO_OFFSET} ${
              activeKey === key
                ? 'bg-accent-500/15 text-accent-fg'
                : 'bg-surface-subtle text-fg-muted'
            }`}
          >
            <span className="text-xs font-semibold leading-tight">{label}</span>
            <span className={`text-xs leading-tight mt-0.5 ${activeKey === key ? 'text-accent-fg' : 'text-fg-subtle'}`}>{sub}</span>
          </button>
        ))}
      </div>

      {/* Ring + controls */}
      <div className="flex-1 flex flex-col items-center justify-center py-1 gap-3 min-h-0">
        <div className="relative shrink-0 w-28 h-28 sm:w-32 sm:h-32">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="6" className="text-surface-subtle" />
            <circle
              cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - pct)}
              className="text-accent-fg"
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg sm:text-xl font-bold tabular-nums leading-none text-fg" aria-hidden="true">{fmtSecs(t)}</span>
            <span className="text-xs font-semibold text-accent-fg mt-0.5">{preset.label}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="w-9 h-9 flex items-center justify-center rounded-full bg-surface-subtle text-fg-muted" aria-hidden="true">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </span>
          <button
            type="button"
            onClick={() => setRunning((v) => !v)}
            aria-label={running ? 'Pause' : 'Start'}
            className={`w-14 h-14 flex items-center justify-center rounded-full text-on-accent shadow-lg bg-accent-500 hover:bg-accent-600 shadow-accent-500/30 transition-[background-color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS}`}
          >
            {running
              ? <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zm8 0h4v16h-4z" /></svg>
              : <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            }
          </button>
          <span className="w-9 h-9 flex items-center justify-center rounded-full bg-surface-subtle text-fg-muted" aria-hidden="true">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 18l8.5-6L6 6v12zm2-8.14L11.03 12 8 14.14V9.86zM16 6h2v12h-2z" />
            </svg>
          </span>
        </div>

        {/* Session dots */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex gap-1.5" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={`w-2 h-2 rounded-full transition-[background-color,transform] duration-200 ease-out ${i < 2 ? 'bg-accent-500 scale-110' : 'bg-surface-strong'}`} />
            ))}
          </div>
          <span className="text-xs text-fg-subtle font-medium">2 sessions today</span>
        </div>
      </div>
    </div>
  );
}

// ── Hero Widget: Tasks (exact replica of TasksWidget) ───────────────────────

type HeroTag = 'work' | 'planning';

interface HeroTask {
  id: number;
  text: string;
  done: boolean;
  color: string;
  date: string;
  tag?: HeroTag;
}

const HERO_TASKS_DATA: HeroTask[] = [
  { id: 1, text: 'Review design mockups',   done: true,  color: DEMO_COLORS.green,  date: 'Mar 21' },
  { id: 2, text: 'Ship v1.4 to production', done: true,  color: DEMO_COLORS.blue,   date: 'Mar 21' },
  { id: 3, text: 'Write weekly update',     done: false, color: DEMO_COLORS.amber,  date: 'Mar 21', tag: 'work' },
  { id: 4, text: 'Plan Q2 roadmap',         done: false, color: DEMO_COLORS.violet, date: 'Mar 22', tag: 'planning' },
];

const TAG_COLORS: Record<HeroTag, string> = { work: DEMO_COLORS.amber, planning: DEMO_COLORS.violet };

function HeroTasksCard() {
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

// ── Hero Widget: Clock (exact replica of ClockWidget) ───────────────────────

function HeroClockCard() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const offsetMins = -now.getTimezoneOffset();
  const offsetSign = offsetMins >= 0 ? '+' : '-';
  const absH = String(Math.floor(Math.abs(offsetMins) / 60)).padStart(2, '0');
  const absM = String(Math.abs(offsetMins) % 60).padStart(2, '0');
  const utcOffset = `UTC${offsetSign}${absH}:${absM}`;
  // split() always returns at least one element, so pop() is never undefined.
  const tzCity = timezone.split('/').pop()!.replace(/_/g, ' ');

  const digitalTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
  });
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div className="h-full bg-surface rounded-xl border border-line-subtle shadow-sm flex flex-col p-3 gap-2 overflow-hidden select-none">
      {/* Header — same as real ClockWidget */}
      <div className="flex items-center justify-between shrink-0">
        <h3 className="font-semibold text-fg flex items-center gap-2 text-sm">
          <svg className="w-4 h-4 text-accent-fg shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Clock
        </h3>
        <div className="p-1 rounded-lg bg-accent-500/15 text-accent-fg" aria-hidden="true">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
          </svg>
        </div>
      </div>

      {/* Analog face — same as real, with maxWidth/maxHeight constraint */}
      <div className="flex-1 flex items-center justify-center min-h-0" aria-hidden="true">
        <div style={{ width: '100%', height: '100%', maxWidth: '110px', maxHeight: '110px' }}>
          <MiniAnalogClock
            hours={now.getHours()}
            minutes={now.getMinutes()}
            seconds={now.getSeconds()}
          />
        </div>
      </div>

      {/* Digital readout — same as real */}
      <div className="text-center shrink-0 space-y-0.5" aria-hidden="true">
        <p className="text-base font-bold tabular-nums tracking-tight text-fg leading-none">
          {digitalTime}
        </p>
        <p className="text-xs text-fg-muted">{dateStr}</p>
        <p className="text-xs text-fg-subtle truncate">{tzCity} · {utcOffset}</p>
      </div>
    </div>
  );
}

// ── Hero Widget: Streak/Consistency (exact replica of StreakWidget) ──────────

const HERO_LAST7 = [
  { day: 'S', done: false, hasTasks: false },
  { day: 'M', done: true,  hasTasks: true  },
  { day: 'T', done: true,  hasTasks: true  },
  { day: 'W', done: true,  hasTasks: true  },
  { day: 'T', done: true,  hasTasks: true  },
  { day: 'F', done: true,  hasTasks: true  },
  { day: 'S', done: false, hasTasks: false, isToday: true },
];

function HeroStreakCard() {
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

// ── Hero XP Toast notification ──────────────────────────────────────────────

function HeroXPToast() {
  const [show, setShow] = useState(false);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const s = setTimeout(() => setShow(true), 3200);
    const g = setTimeout(() => setGone(true), 5800);
    return () => { clearTimeout(s); clearTimeout(g); };
  }, []);
  return (
    <AnimatePresence>
      {show && !gone && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.88, x: 12 }}
          animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
          exit={{ opacity: 0, y: -4, scale: 0.9, x: 12 }}
          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          className="absolute bottom-3 right-3 bg-surface border border-line-subtle rounded-xl px-2.5 py-2 shadow-xl shadow-black/[0.08] flex items-center gap-2 pointer-events-none z-sticky"
        >
          <div className="w-6 h-6 rounded-full bg-accent-500/15 flex items-center justify-center shrink-0" aria-hidden="true">
            <span className="text-xs">⚡</span>
          </div>
          <div>
            <p className="text-xs font-bold text-fg leading-tight">+25 XP earned</p>
            <p className="text-xs text-fg-subtle leading-tight">Focus session complete</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Feature card with cursor glow ───────────────────────────────────────────

interface FeatureCardProps {
  f: Feature;
  variants: Variants;
}

function FeatureCard({ f, variants }: FeatureCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  // Writes the pointer position to CSS variables instead of React state, so
  // moving the mouse never re-renders the card.
  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--y', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={cardRef}
      variants={variants}
      onMouseMove={handleMouseMove}
      className="relative bg-surface rounded-xl p-6 border border-line-subtle shadow-sm hover:border-feature-line-hover hover:shadow-md hover:-translate-y-0.5 transition-[border-color,box-shadow,transform] duration-200 ease-out group flex flex-col gap-4 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 ease-out"
        style={{
          background: 'radial-gradient(220px circle at var(--x, 0px) var(--y, 0px), rgb(var(--accent-500) / 0.10), transparent 70%)',
        }}
      />
      <div className="w-8 h-8 rounded text-fg-subtle group-hover:text-accent-fg transition-colors flex items-center justify-center shrink-0" aria-hidden="true">
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d={f.icon} />
        </svg>
      </div>
      <div>
        <h3 className="text-base font-medium text-fg mb-2">{f.title}</h3>
        <p className="text-sm text-fg-muted font-light leading-relaxed">{f.description}</p>
      </div>
    </motion.div>
  );
}

// ── Sidebar icons for mini browser preview ───────────────────────────────────

const SIDEBAR_ICONS = [
  { d: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z', active: false },
  { d: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4', active: false },
  { d: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z', active: false },
  { d: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', active: true },
  { d: 'M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z', active: false },
];

// ── Main landing page ────────────────────────────────────────────────────────

export default function LandingPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const darkMode = useUIStore((s) => s.darkMode);
  const toggleDarkMode = useUIStore((s) => s.toggleDarkMode);

  return (
    <div className="min-h-screen bg-canvas text-fg flex flex-col font-sans antialiased transition-colors">

      {/* ── Nav ── */}
      <header className="border-b border-line-subtle/50 sticky top-0 bg-canvas/80 backdrop-blur-md z-nav" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className={`${CONTAINER.page} ${GUTTER} h-16 flex items-center justify-between`}>
          <Link to="/" className={`flex items-center gap-3 group rounded-md ${FOCUS_NO_OFFSET}`}>
            <div className="w-8 h-8 bg-accent-500 rounded-md flex items-center justify-center transition-transform group-hover:scale-105 shadow-sm">
              <LogoIcon className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-base font-medium text-fg tracking-tight">FlowDesk</span>
          </Link>

          <nav className="flex items-center gap-3">
            <Link to="/changelog" className={`hidden sm:block px-3 py-2 rounded-lg text-sm text-fg-muted hover:text-fg transition-colors ${FOCUS_NO_OFFSET}`}>
              Changelog
            </Link>
            <button
              type="button"
              onClick={toggleDarkMode}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`p-2 rounded-lg text-fg-subtle hover:text-fg-label hover:bg-surface-subtle transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_NO_OFFSET}`}
            >
              {darkMode ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
            {user ? (
              <button
                type="button"
                onClick={() => navigate('/app')}
                className={`ml-1 px-5 py-2 text-sm font-medium text-on-accent bg-gradient-to-b from-accent-400 to-accent-500 hover:from-accent-500 hover:to-accent-600 rounded-lg shadow-sm transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS}`}
              >
                Open dashboard
              </button>
            ) : (
              <>
                <Link to="/login" className={`hidden sm:inline px-4 py-2 rounded-lg text-sm text-fg-body hover:text-fg dark:hover:text-fg-body transition-colors ${FOCUS_NO_OFFSET}`}>
                  Sign in
                </Link>
                <Link to="/signup" className={`px-4 sm:px-5 py-1.5 sm:py-2 text-sm font-medium text-on-accent bg-gradient-to-b from-accent-400 to-accent-500 hover:from-accent-500 hover:to-accent-600 rounded-lg shadow-sm hover:shadow transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS}`}>
                  Get started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative flex-1 flex flex-col items-center justify-center pt-20 pb-16 px-6 overflow-hidden">

        {/* Background orbs */}
        <motion.div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-hero-glow/40 dark:bg-hero-glow/10 blur-[120px] rounded-full pointer-events-none will-change-transform"
          animate={{ scale: [1, 1.07, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="absolute top-20 left-1/4 w-[300px] h-[300px] bg-hero-glow-cool/20 dark:bg-hero-glow-cool/10 blur-[80px] rounded-full pointer-events-none" aria-hidden="true" />
        <div className="absolute top-10 right-1/4 w-[250px] h-[250px] bg-hero-glow-fresh/15 dark:bg-hero-glow-fresh/[0.08] blur-[80px] rounded-full pointer-events-none" aria-hidden="true" />

        {/* Floating ambient toasts + badges */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {/* Streak toast — top left */}
          <motion.div
            initial={{ opacity: 0, x: -24, y: 8 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ delay: 0.9, duration: DURATION.slow, ease: EASE_OUT }}
            className="absolute top-12 left-6 lg:left-16 xl:left-24 hidden lg:block"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="flex items-center gap-2 bg-surface border border-line rounded-2xl px-3.5 py-2.5 shadow-lg shadow-black/[0.06]"
            >
              <div className="w-7 h-7 rounded-full bg-streak-flame/15 flex items-center justify-center shrink-0">
                <span className="text-sm leading-none">🔥</span>
              </div>
              <div>
                <p className="text-xs font-bold text-fg leading-tight">14-day streak!</p>
                <p className="text-xs text-fg-subtle leading-tight">Keep it going</p>
              </div>
            </motion.div>
          </motion.div>

          {/* XP toast — top right */}
          <motion.div
            initial={{ opacity: 0, x: 24, y: 8 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ delay: 1.2, duration: DURATION.slow, ease: EASE_OUT }}
            className="absolute top-10 right-6 lg:right-16 xl:right-24 hidden lg:block"
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
              className="flex items-center gap-2 bg-surface border border-line rounded-2xl px-3.5 py-2.5 shadow-lg shadow-black/[0.06]"
            >
              <div className="w-7 h-7 rounded-full bg-accent-500/15 flex items-center justify-center shrink-0">
                <span className="text-sm leading-none">⚡</span>
              </div>
              <div>
                <p className="text-xs font-bold text-fg leading-tight">+25 XP earned</p>
                <p className="text-xs text-fg-subtle leading-tight">Focus session complete</p>
              </div>
            </motion.div>
          </motion.div>

          {/* Daily challenge badge — mid left */}
          <motion.div
            initial={{ opacity: 0, x: -20, y: 8 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ delay: 1.5, duration: DURATION.slow, ease: EASE_OUT }}
            className="absolute top-32 left-4 lg:left-12 xl:left-20 hidden lg:block"
          >
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
              className="flex items-center gap-2 bg-surface border border-line rounded-2xl px-3 py-2 shadow-lg shadow-black/[0.06]"
            >
              <span className="text-sm leading-none">🎯</span>
              <span className="text-xs font-semibold text-fg-label whitespace-nowrap">Daily challenge done!</span>
            </motion.div>
          </motion.div>

          {/* Level up badge — mid right */}
          <motion.div
            initial={{ opacity: 0, x: 20, y: 8 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ delay: 1.8, duration: DURATION.slow, ease: EASE_OUT }}
            className="absolute top-28 right-4 lg:right-12 xl:right-20 hidden lg:block"
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              className="flex items-center gap-2 bg-surface border border-line rounded-2xl px-3 py-2 shadow-lg shadow-black/[0.06]"
            >
              <span className="text-sm leading-none">🏆</span>
              <span className="text-xs font-semibold text-fg-label whitespace-nowrap">Lv. 12 · Focused</span>
            </motion.div>
          </motion.div>
        </div>

        {/* Text content */}
        <motion.div
          className={`${CONTAINER.prose} text-center relative z-raised`}
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-line-strong text-fg-muted text-xs font-medium uppercase tracking-widest mb-8 bg-surface shadow-sm">
            <motion.span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-accent-500"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            Your productivity HQ
          </motion.div>

          <motion.h1 variants={fadeUp} className="text-5xl sm:text-6xl md:text-7xl font-light text-fg leading-[1.15] tracking-tight mb-6 text-balance">
            Stop juggling tabs.{' '}
            <motion.span
              className="text-accent-600 dark:text-accent-400 font-medium"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.85, duration: DURATION.slow, ease: EASE_OUT }}
            >
              Start getting things done.
            </motion.span>
          </motion.h1>

          <motion.p variants={fadeUp} className="text-lg text-fg-muted font-light leading-relaxed mb-8 max-w-2xl mx-auto text-balance">
            Tasks, calendar, notes, focus timer, bookmarks — all in one dashboard. Drag, resize, and build the exact workspace your brain needs.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-col items-center gap-2 mb-10">
            {[
              'Drag-and-drop layout built for how you think',
              'Every tool in one tab — no more context-switching',
              'XP, streaks, and challenges that actually motivate',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-fg-muted font-light">
                <svg className="w-4 h-4 text-accent-fg shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                {item}
              </div>
            ))}
          </motion.div>

          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {user ? (
              <button
                type="button"
                onClick={() => navigate('/app')}
                className={`w-full sm:w-auto px-8 py-3 bg-gradient-to-b from-accent-400 to-accent-500 hover:from-accent-500 hover:to-accent-600 text-on-accent text-sm font-medium rounded-lg shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-[background-color,box-shadow,transform] duration-150 ease-out ${FOCUS}`}
              >
                Go to your dashboard &rarr;
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/signup')}
                  className={`w-full sm:w-auto px-8 py-3 bg-gradient-to-b from-accent-400 to-accent-500 hover:from-accent-500 hover:to-accent-600 text-on-accent text-sm font-medium rounded-lg shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-[background-color,box-shadow,transform] duration-150 ease-out ${FOCUS}`}
                >
                  Get started — it's free
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/demo')}
                  className={`w-full sm:w-auto px-8 py-3 bg-surface border border-line-strong hover:border-line-heavy hover:bg-surface-muted text-fg-control text-sm font-medium rounded-lg transition-[background-color,border-color,transform] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] ${FOCUS}`}
                >
                  See it in action
                </button>
              </>
            )}
          </motion.div>
        </motion.div>

        {/* ── Live dashboard preview ── */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.entrance, delay: 0.32, ease: EASE_OUT }}
          className={`mt-20 ${CONTAINER.content} relative z-raised`}
        >
          {/* Ambient glow */}
          <div className="absolute -inset-x-10 -top-10 bottom-0 pointer-events-none" aria-hidden="true">
            <div className="absolute inset-0 bg-gradient-to-b from-accent-300/25 via-showcase-glow/10 to-transparent dark:from-accent-600/[0.18] dark:via-showcase-glow/5 dark:to-transparent blur-3xl rounded-3xl" />
          </div>

          {/* Browser frame */}
          <div className="relative rounded-2xl border border-line-strong/80 dark:border-line-strong/60 bg-surface shadow-showcase dark:shadow-showcase-dark overflow-hidden">

            {/* Titlebar */}
            <div className="bg-surface-well/90 border-b border-line-subtle px-4 py-2.5 flex items-center gap-3" aria-hidden="true">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: BRAND.macWindow.close }} />
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: BRAND.macWindow.minimize }} />
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: BRAND.macWindow.zoom }} />
              </div>
              <div className="hidden sm:flex flex-1 justify-center">
                <div className="flex items-center bg-surface-raised border border-line-strong rounded-md px-3 py-1 gap-1.5 w-44">
                  <svg className="w-2.5 h-2.5 text-fg-icon shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span className="text-xs text-fg-subtle font-mono whitespace-nowrap">go-flowdesk.vercel.app</span>
                </div>
              </div>
            </div>

            {/* App shell: sidebar + widget grid */}
            <div className="flex bg-app/70 dark:bg-app/80">

              {/* Mini sidebar — same structure as real Sidebar */}
              <div className="hidden sm:flex flex-col items-center gap-1 w-11 shrink-0 bg-surface border-r border-line-subtle dark:border-line-subtle/70 py-3 px-1.5" aria-hidden="true">
                <div className="w-6 h-6 bg-accent-500 rounded-md flex items-center justify-center mb-2 shadow-sm shadow-accent-500/30 shrink-0">
                  <LogoIcon className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                </div>
                {SIDEBAR_ICONS.map(({ d, active }, i) => (
                  <div key={i} className={`w-7 h-7 rounded-lg flex items-center justify-center ${active ? 'bg-accent-500/10' : ''}`}>
                    <svg className={`w-3.5 h-3.5 ${active ? 'text-accent-fg' : 'text-fg-faint'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
                    </svg>
                  </div>
                ))}
              </div>

              {/* Widget grid */}
              <div className="flex-1 p-2.5 sm:p-3 relative overflow-hidden">
                <HeroXPToast />

                {/* 3-col grid: Focus | Tasks | [Clock + Streak stacked] */}
                <div className="grid grid-cols-1 sm:grid-cols-3 sm:grid-rows-2 gap-2 sm:gap-2.5 sm:h-[460px]">

                  {/* Focus Timer — spans 2 rows */}
                  <motion.div
                    custom={0} initial="hidden" animate="visible" variants={widgetEnter}
                    className="h-80 sm:h-auto sm:row-span-2"
                  >
                    <HeroFocusCard />
                  </motion.div>

                  {/* Tasks — spans 2 rows */}
                  <motion.div
                    custom={1} initial="hidden" animate="visible" variants={widgetEnter}
                    className="h-64 sm:h-auto sm:row-span-2"
                  >
                    <HeroTasksCard />
                  </motion.div>

                  {/* Clock — top-right */}
                  <motion.div
                    custom={2} initial="hidden" animate="visible" variants={widgetEnter}
                    className="hidden sm:block"
                  >
                    <HeroClockCard />
                  </motion.div>

                  {/* Streak — bottom-right */}
                  <motion.div
                    custom={3} initial="hidden" animate="visible" variants={widgetEnter}
                    className="hidden sm:block"
                  >
                    <HeroStreakCard />
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── How it works ── */}
      <section className="py-24 px-6 border-t border-line-subtle bg-canvas">
        <div className={CONTAINER.narrow}>
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={fadeUp}
            className="mb-14 text-center"
          >
            <h2 className="text-3xl font-light text-fg mb-4 tracking-tight">Up and running in minutes.</h2>
            <p className="text-fg-muted font-light max-w-xl mx-auto">Three steps. No setup wizard. No onboarding email sequence. Just open it and go.</p>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-10"
          >
            {[
              {
                step: '1', title: 'Throw everything in.',
                description: 'Tasks, goals, notes — dump it all in. Assign dates, colors, and tags. FlowDesk keeps it organized so you don\'t have to think about it.',
                icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
              },
              {
                step: '2', title: 'Build your perfect layout.',
                description: 'Drag widgets. Resize them. Move them around until it just clicks. Save multiple layouts and switch between them in one click.',
                icon: 'M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z',
              },
              {
                step: '3', title: 'Show up. Get rewarded.',
                description: 'Run focus sessions. Earn XP. Hit your streak. FlowDesk makes coming back every day feel less like discipline and more like a game you actually want to win.',
                icon: 'M13 10V3L4 14h7v7l9-11h-7z',
              },
            ].map((item) => (
              <motion.div key={item.step} variants={fadeUp} className="flex flex-col items-center text-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-feature-tile dark:bg-feature-tile/20 border border-feature-tile-line dark:border-feature-tile-line/50 flex items-center justify-center text-accent-fg shrink-0" aria-hidden="true">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                    <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-medium text-fg mb-2">{item.title}</h3>
                  <p className="text-sm text-fg-muted font-light leading-relaxed">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-24 px-6 border-t border-line-subtle bg-surface-well/30 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" aria-hidden="true" style={{ backgroundImage: 'radial-gradient(circle, rgb(var(--pattern-dot)) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className={CONTAINER.page}>
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={fadeUp}
            className="mb-16 md:text-center"
          >
            <h2 className="text-3xl font-light text-fg mb-4 tracking-tight">Eight tools. One tab.</h2>
            <p className="text-fg-muted font-light max-w-2xl mx-auto">Each widget does exactly one thing, really well. Together they replace the six apps you had open in the background.</p>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {FEATURES.map((f) => (
              <FeatureCard key={f.title} f={f} variants={fadeUp} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Gamification ── */}
      <section className="py-24 px-6 border-t border-line-subtle">
        <div className={CONTAINER.page}>
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={fadeUp}
            className="mb-12 md:text-center"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-line-strong text-fg-muted text-xs font-medium uppercase tracking-widest mb-6 bg-surface shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-reward" aria-hidden="true" />
              The fun part <span aria-hidden="true">🎯</span>
            </div>
            <h2 className="text-3xl font-light text-fg mb-4 tracking-tight">Productive feels good here.</h2>
            <p className="text-fg-muted font-light max-w-2xl mx-auto">FlowDesk rewards you for showing up. Earn XP for every task, every session, every streak you protect. It adds up faster than you'd think.</p>
          </motion.div>

          {/* XP progress visual — same style as real sidebar progress section */}
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="max-w-2xl mx-auto mb-14"
          >
            <div className="bg-surface rounded-2xl border border-line-subtle shadow-sm p-5">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-full bg-accent-500/10 flex items-center justify-center shrink-0" aria-hidden="true">
                  <span className="text-xl leading-none">⚡</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-fg">Lv. 12 · Focused</span>
                    <span className="text-xs text-fg-subtle tabular-nums">1,240 / 1,500 XP</span>
                  </div>
                  <div className="h-2 bg-surface-subtle rounded-full overflow-hidden" aria-hidden="true">
                    {/* Gradient on an inner 82.7%-wide bar so scaling the wrapper keeps the same gradient as before */}
                    <motion.div
                      className="h-full w-full origin-left"
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: DURATION.entrance, ease: EASE_OUT, delay: 0.2 }}
                    >
                      <div className="h-full w-[82.7%] bg-gradient-to-r from-accent-400 to-accent-500 rounded-full" />
                    </motion.div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4 flex-wrap">
                {[
                  { xp: '+10 XP', note: 'Task done', delay: 0.4 },
                  { xp: '+25 XP', note: 'Focus session', delay: 0.55 },
                  { xp: '+50 XP', note: 'Daily challenge', delay: 0.7 },
                  { xp: '+100 XP', note: '7-day streak', delay: 0.85 },
                ].map(({ xp, note, delay }) => (
                  <motion.div
                    key={xp}
                    initial={{ opacity: 0, y: 4, scale: 0.85 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay, duration: DURATION.slow, ease: EASE_OUT }}
                    className="flex items-center gap-1.5 bg-surface-muted dark:bg-surface-muted/60 rounded-lg px-2.5 py-1.5"
                  >
                    <span className="text-xs font-bold text-accent-fg">{xp}</span>
                    <span className="text-xs text-fg-subtle">{note}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {GAMIFICATION_FEATURES.map((f) => (
              <motion.div
                key={f.title}
                variants={fadeUp}
                className="bg-surface rounded-xl p-6 border border-line-subtle shadow-sm hover:border-reward-line hover:shadow-md hover:-translate-y-0.5 transition-[border-color,box-shadow,transform] duration-200 ease-out flex flex-col gap-4"
              >
                <span className="text-2xl leading-none" aria-hidden="true">{f.icon}</span>
                <div>
                  <h3 className="text-base font-medium text-fg mb-2">{f.title}</h3>
                  <p className="text-sm text-fg-muted font-light leading-relaxed">{f.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Principles ── */}
      <section className="py-24 px-6 border-t border-line-subtle bg-surface-well/30">
        <div className={CONTAINER.page}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            >
              <h2 className="text-3xl font-light text-fg mb-4 tracking-tight">Built for how you actually work.</h2>
              <p className="text-lg text-fg-muted font-light leading-relaxed">
                Most tools shove you into their system. FlowDesk doesn't. It bends to fit the way you think, not the other way around.
              </p>
            </motion.div>

            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
              className="flex flex-col gap-10"
            >
              {PRINCIPLES.map((p, i) => (
                <motion.div key={i} variants={fadeUp} className="flex gap-5">
                  <div className="w-8 h-8 rounded-full border border-line-strong bg-surface flex items-center justify-center text-fg-subtle text-sm font-medium shrink-0">
                    {i + 1}
                  </div>
                  <div>
                    <h3 className="text-base font-medium text-fg mb-1.5">{p.title}</h3>
                    <p className="text-sm text-fg-muted font-light leading-relaxed">{p.description}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      {!user && (
        <section className="py-24 px-6 bg-accent-700 relative overflow-hidden">
          {/* Dot grid */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.12]"
            aria-hidden="true"
            style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }}
          />
          {/* Glow orbs */}
          <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-white/10 blur-3xl rounded-full pointer-events-none" aria-hidden="true" />
          <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] bg-white/[0.08] blur-3xl rounded-full pointer-events-none" aria-hidden="true" />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: DURATION.slow, ease: EASE_OUT }}
            className="max-w-2xl mx-auto text-center relative z-raised"
          >
            <h2 className="text-4xl font-light text-white mb-4 tracking-tight">Ready to finally have a system?</h2>
            <p className="text-white font-light mb-10 text-lg">
              Free. No credit card. No onboarding wizard. Just open it and start.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="w-full sm:w-auto px-8 py-3.5 bg-white text-accent-700 text-sm font-semibold rounded-xl shadow-xl hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-[box-shadow,transform] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-accent-500"
              >
                Get started — it's free
              </button>
              <button
                type="button"
                onClick={() => navigate('/demo')}
                className="w-full sm:w-auto px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-xl border border-white/20 transition-[background-color,border-color,transform] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-accent-500"
              >
                See it in action first
              </button>
            </div>
            <p className="mt-6 text-xs text-white font-light">Seriously, it takes about 30 seconds to set up.</p>
          </motion.div>
        </section>
      )}

      {/* ── Footer ── */}
      <footer className="border-t border-line-subtle py-8 px-6 bg-canvas mt-auto">
        <div className={`${CONTAINER.page} flex flex-col md:flex-row items-center justify-between gap-6`}>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-fg-subtle">
              <LogoIcon className="w-4 h-4" />
              <span className="text-sm font-medium text-fg">FlowDesk</span>
            </div>
            <span className="text-surface-strong" aria-hidden="true">|</span>
            <Link to="/changelog" className={`rounded-sm text-xs text-fg-subtle hover:text-fg transition-colors font-medium ${FOCUS_NO_OFFSET}`}>
              v{LATEST_RELEASE.version}
            </Link>
          </div>
          <div className="flex flex-col items-center md:items-end gap-2">
            <nav className="flex items-center gap-8 text-xs text-fg-subtle">
              <Link to="/changelog" className={`rounded-sm hover:text-fg transition-colors ${FOCUS_NO_OFFSET}`}>Changelog</Link>
              <Link to="/faq" className={`rounded-sm hover:text-fg transition-colors ${FOCUS_NO_OFFSET}`}>FAQ</Link>
              <Link to="/terms" className={`rounded-sm hover:text-fg transition-colors ${FOCUS_NO_OFFSET}`}>Terms</Link>
              <Link to="/privacy" className={`rounded-sm hover:text-fg transition-colors ${FOCUS_NO_OFFSET}`}>Privacy</Link>
            </nav>
            <span className="text-xs text-fg-faint">© 2026 FlowDesk · Made by James with love <span aria-hidden="true">❤️</span></span>
          </div>
        </div>
      </footer>
    </div>
  );
}
