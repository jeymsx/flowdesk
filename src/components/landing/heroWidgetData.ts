import { DEMO_COLORS } from '../ui/colors';

// ── Helpers ──────────────────────────────────────────────────────────────────

export function fmtSecs(s: number): string {
  return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
}

// ── Analog clock math (identical to real ClockWidget) ──────────────────────

export function handPoint(deg: number, length: number, cx = 100, cy = 100): { x: number; y: number } {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + length * Math.cos(rad), y: cy + length * Math.sin(rad) };
}

// ── Hero Widget: Focus Timer presets ─────────────────────────────────────────

export type HeroPresetKey = '25' | '50' | '90' | 'c';

export interface HeroPreset {
  key: HeroPresetKey;
  label: string;
  sub: string;
  totalSecs: number;
}

export const HERO_PRESETS: HeroPreset[] = [
  { key: '25', label: 'Sprint',      sub: '25 / 5 min',   totalSecs: 25 * 60 },
  { key: '50', label: 'Deep Work',   sub: '50 / 10 min',  totalSecs: 50 * 60 },
  { key: '90', label: 'Flow State',  sub: '90 / 15 min',  totalSecs: 90 * 60 },
  { key: 'c',  label: 'Custom',      sub: 'Set your own', totalSecs: 25 * 60 },
];

// ── Hero Widget: Tasks data ──────────────────────────────────────────────────

export type HeroTag = 'work' | 'planning';

export interface HeroTask {
  id: number;
  text: string;
  done: boolean;
  color: string;
  date: string;
  tag?: HeroTag;
}

export const HERO_TASKS_DATA: HeroTask[] = [
  { id: 1, text: 'Review design mockups',   done: true,  color: DEMO_COLORS.green,  date: 'Mar 21' },
  { id: 2, text: 'Ship v1.4 to production', done: true,  color: DEMO_COLORS.blue,   date: 'Mar 21' },
  { id: 3, text: 'Write weekly update',     done: false, color: DEMO_COLORS.amber,  date: 'Mar 21', tag: 'work' },
  { id: 4, text: 'Plan Q2 roadmap',         done: false, color: DEMO_COLORS.violet, date: 'Mar 22', tag: 'planning' },
];

export const TAG_COLORS: Record<HeroTag, string> = { work: DEMO_COLORS.amber, planning: DEMO_COLORS.violet };

// ── Hero Widget: Streak data ─────────────────────────────────────────────────

export const HERO_LAST7 = [
  { day: 'S', done: false, hasTasks: false },
  { day: 'M', done: true,  hasTasks: true  },
  { day: 'T', done: true,  hasTasks: true  },
  { day: 'W', done: true,  hasTasks: true  },
  { day: 'T', done: true,  hasTasks: true  },
  { day: 'F', done: true,  hasTasks: true  },
  { day: 'S', done: false, hasTasks: false, isToday: true },
];
