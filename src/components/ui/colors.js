// @ts-check
// Data colors used from JavaScript (inline styles, chart props, user-pickable
// palettes). These are data, not theme: they look the same in light and dark.
// Theme colors live as CSS variables in src/index.css + tailwind.config.js.

/** Default color for new tags/events and the fallback when one has no color. */
export const DEFAULT_ITEM_COLOR = '#22c55e'; // accent-500

/** Event / task color choices (Calendar, Tasks, Sidebar, MobileCalendarView). */
export const EVENT_COLORS = [
  '#22c55e', // green  (accent-500)
  '#3b82f6', // blue-500
  '#f59e0b', // amber-500
  '#ef4444', // red-500
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
  '#14b8a6', // teal-500
];

/** Swatch presets for ColorPickerButton (order matters: 4 per row). */
export const PICKER_PRESETS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308',
  '#22c55e', '#14b8a6', '#3b82f6', '#6366f1',
  '#8b5cf6', '#ec4899', '#64748b', '#000000',
];

/** Landing-page demo data colors (task dots / tags in the hero preview). */
export const DEMO_COLORS = {
  green: '#22c55e',
  blue: '#3b82f6',
  amber: '#f59e0b',
  violet: '#8b5cf6',
};

/** Text color to put on top of a user color (pair with isLightColor()). */
export const ON_COLOR = {
  dark: '#111827', // gray-900, for light backgrounds
  light: '#ffffff', // for dark backgrounds
};

/** Chip shown for a tag that no longer exists / is disabled (TasksWidget). */
export const MUTED_CHIP = { backgroundColor: '#f3f4f6', color: '#9ca3af' }; // gray-100 / gray-400

/** Placeholder text inside hex inputs. */
export const HEX_PLACEHOLDER = '#000000';

/** Dashed outline color for an empty swatch (HexPickerBtn). */
export const EMPTY_SWATCH_BORDER = '#9ca3af'; // gray-400

/** Recharts colors (AdminPage). Same in both themes. */
export const CHART = {
  accent: '#22c55e', // accent-500, bars / lines
  danger: '#ef4444', // red-500, highlighted cell
  axis: '#9ca3af', // gray-400, tick labels
  cursor: 'rgba(34,197,94,0.04)', // tooltip hover band
};

/** Accent glow used in box-shadows (XP bar, music live dot). */
export const ACCENT_GLOW = {
  soft: 'rgba(34,197,94,0.4)',
  strong: 'rgba(34,197,94,0.5)',
};

/** Error toast (App.jsx toast styles). */
export const TOAST = {
  errorBg: 'rgba(239,68,68,0.95)', // red-500 @ 95%
  text: '#fff',
  border: 'rgba(255,255,255,0.12)',
  shadow: '0 4px 24px rgba(0,0,0,0.25)',
};

/**
 * Solid app background per theme. Must match --app-bg in index.css
 * (gray-50 / gray-950). Use for <meta name="theme-color">,
 * document.documentElement.style.backgroundColor, index.html and the PWA manifest.
 */
export const APP_BG = { light: '#f9fafb', dark: '#030712' };

/** Surface (card/panel) per theme, for pop-out windows (FloatingTimer/Note). */
export const SURFACE_BG = { light: '#ffffff', dark: '#111827' }; // white / gray-900

/**
 * Always-dark mini music player chrome (MusicPlayer). It floats over either
 * theme, so these are theme-independent on purpose.
 */
export const MINI_PLAYER = {
  shadow: '0 32px 64px -12px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.07)',
  title: 'rgba(255,255,255,0.9)',
};

// ── Categorical class maps ───────────────────────────────────────────────────
// Hue-per-category palettes (tiers, tags, changelog categories). These are
// data colors expressed as Tailwind classes, including their dark variants,
// so they stay as raw palette classes here in one place. Tailwind scans this
// file, so every class below is generated.

/** Per-tag note chips (NotesPanel), picked by a hash of the tag name. */
export const NOTE_TAG_CLASSES = [
  'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
  'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
];

/** Level badge per tier (AdminPage): lv 1-2, 3-4, 5-6, 7+. */
export const LEVEL_TIER_CLASSES = [
  'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400',
  'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400',
  'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400',
  'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400',
];

/** Streak milestone cards (AdminPage), keyed by milestone days. */
export const STREAK_MILESTONE_CLASSES = {
  7: { color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-500/10', border: 'border-green-100 dark:border-green-500/20' },
  30: { color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10', border: 'border-blue-100 dark:border-blue-500/20' },
  100: { color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10', border: 'border-amber-100 dark:border-amber-500/20' },
};

/** Avatar colors for leaderboard ranks 1-3 (gold, silver, bronze); others use accent. */
export const RANK_AVATAR_CLASSES = [
  'bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400',
  'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300',
  'bg-orange-100 dark:bg-orange-500/15 text-orange-500 dark:text-orange-400',
];

/** Changelog category badge (pill) classes, keyed by category color name. */
export const CHANGELOG_BADGE_CLASSES = {
  accent: 'bg-accent-500/10 text-accent-500 border-accent-500/20',
  blue: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  purple: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  yellow: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20',
  pink: 'bg-pink-500/10 text-pink-500 border-pink-500/20',
  red: 'bg-red-500/10 text-red-500 border-red-500/20',
  teal: 'bg-teal-500/10 text-teal-500 border-teal-500/20',
  orange: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  gray: 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20',
};

/** Changelog category bullet-dot classes, keyed by category color name. */
export const CHANGELOG_DOT_CLASSES = {
  accent: 'bg-accent-500',
  blue: 'bg-blue-500',
  purple: 'bg-purple-500',
  yellow: 'bg-yellow-500',
  pink: 'bg-pink-500',
  red: 'bg-red-500',
  teal: 'bg-teal-500',
  orange: 'bg-orange-500',
  gray: 'bg-gray-400',
};

/** Third-party brand colors. Never theme these. */
export const BRAND = {
  google: { blue: '#4285F4', green: '#34A853', yellow: '#FBBC05', red: '#EA4335' },
  macWindow: { close: '#FF5F57', minimize: '#FEBC2E', zoom: '#28C840' },
};
