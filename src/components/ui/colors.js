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

/** Third-party brand colors. Never theme these. */
export const BRAND = {
  google: { blue: '#4285F4', green: '#34A853', yellow: '#FBBC05', red: '#EA4335' },
  macWindow: { close: '#FF5F57', minimize: '#FEBC2E', zoom: '#28C840' },
};
