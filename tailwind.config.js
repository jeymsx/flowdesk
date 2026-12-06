/** @type {import('tailwindcss').Config} */
import { LAYERS } from './src/components/ui/layers.js';

// Theme-aware color backed by a CSS variable in src/index.css (RGB channels).
// Opacity modifiers work: bg-surface/80, border-line/50, etc.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;
// Token whose dark value has a baked-in alpha (e.g. red-500/10). Full color,
// so opacity modifiers do NOT apply to these.
const fixed = (name) => `rgb(var(--${name}))`;

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      // Type scale: Tailwind's steps (xs 12 · sm 14 · base 16 · lg 18 · xl 20 ·
      // 2xl 24 · 3xl 30 · 4xl 36 · 5xl 48 · 6xl 60 · 7xl 72 · 8xl 96 · 9xl 128)
      // plus one display size. 12px (text-xs) is the floor; arbitrary
      // text-[Npx] sizes are blocked by ESLint (eslint.config.js).
      zIndex: Object.fromEntries(Object.entries(LAYERS).map(([k, v]) => [k, String(v)])),
      borderRadius: {
        '4xl': '1.75rem', // large dialogs (What's New)
      },
      fontSize: {
        '10xl': ['10rem', { lineHeight: '1' }],
      },
      colors: {
        // Brand accent (green). Hex values unchanged; also mirrored as
        // --accent-* variables in index.css for raw CSS.
        accent: {
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          fg: v('accent-fg'), // accent-700 light / accent-400 dark: accent text, links, icons
        },
        'on-accent': v('on-accent'), // text on accent/success fills

        app: v('app-bg'), // bg-gray-50 dark:bg-gray-950
        canvas: v('canvas'), // bg-white dark:bg-gray-950
        surface: {
          DEFAULT: v('surface'), // bg-white dark:bg-gray-900
          muted: v('surface-muted'), // bg-gray-50 dark:bg-gray-800
          subtle: v('surface-subtle'), // bg-gray-100 dark:bg-gray-800
          strong: v('surface-strong'), // bg-gray-200 dark:bg-gray-700
          'hover-soft': fixed('surface-hover-soft'), // bg-gray-50 dark:bg-gray-800/50
          raised: v('surface-raised'), // white | gray-800 (inputs/cards on a surface)
          selected: v('surface-selected'), // white | gray-700 (active segment)
          chip: v('surface-chip'), // gray-100 | gray-700
          'chip-hover': v('surface-chip-hover'), // gray-200 | gray-600
          inset: v('surface-inset'), // gray-100 | gray-900
          well: v('surface-well'), // gray-50 | gray-900
        },
        scrim: v('scrim'), // bg-black/50 overlays

        line: {
          DEFAULT: v('line'), // border-gray-200 dark:border-gray-800
          subtle: v('line-subtle'), // border-gray-100 dark:border-gray-800
          strong: v('line-strong'), // border-gray-200 dark:border-gray-700
          heavy: v('line-heavy'), // border-gray-300 dark:border-gray-600
          soft: v('line-soft'), // gray-100 | gray-700
          faint: v('line-faint'), // gray-50 | gray-800 (table dividers)
        },

        fg: {
          DEFAULT: v('fg'), // text-gray-900 dark:text-white
          soft: v('fg-soft'), // text-gray-800 dark:text-gray-200
          secondary: v('fg-secondary'), // text-gray-700 dark:text-gray-300
          muted: v('fg-muted'), // text-gray-500 dark:text-gray-400
          subtle: v('fg-subtle'), // text-gray-400 dark:text-gray-500
          faint: v('fg-faint'), // text-gray-300 dark:text-gray-600
          placeholder: v('fg-placeholder'), // placeholder-gray-400
          icon: v('fg-icon'), // text-gray-400 (no dark variant)
          'icon-hover': v('fg-icon-hover'), // hover:text-gray-700 dark:hover:text-white
          app: v('fg-app'), // gray-900 | gray-100 (app root text)
          heading: v('fg-heading'), // gray-800 | gray-100
          label: v('fg-label'), // gray-700 | gray-200
          control: v('fg-control'), // gray-600 | gray-300
          body: v('fg-body'), // gray-600 | gray-400
          chip: v('fg-chip'), // gray-500 | gray-200
          neutral: v('fg-neutral'), // gray-500 both
          ghost: v('fg-ghost'), // gray-300 | gray-700
          'icon-active': v('fg-icon-active'), // gray-600 | gray-200
          'icon-hover-soft': v('fg-icon-hover-soft'), // gray-600 | white
        },

        danger: {
          DEFAULT: v('danger'), // bg-red-500 / text-red-500
          hover: v('danger-hover'), // hover:bg-red-600
          fg: v('danger-fg'), // text-red-500 dark:text-red-400
          soft: fixed('danger-soft'), // bg-red-50 dark:bg-red-500/10
          'soft-hover': fixed('danger-soft-hover'), // bg-red-100 dark:bg-red-500/20
          line: fixed('danger-line'), // border-red-200 dark:border-red-500/20
          subtle: v('danger-subtle'), // red-400 both (inline errors, invalid inputs)
          'fg-strong': v('danger-fg-strong'), // red-600 | red-400
        },
        warning: {
          DEFAULT: v('warning'), // amber-500
          fg: v('warning-fg'), // text-amber-600 dark:text-amber-400
          soft: fixed('warning-soft'), // bg-amber-50 dark:bg-amber-500/10
          line: fixed('warning-line'), // border-amber-200 dark:border-amber-500/20
          tile: v('warning-tile'), // amber-100 | amber-900
          icon: v('warning-icon'), // amber-500 | amber-400
          'fg-strong': v('warning-fg-strong'), // amber-700 | amber-400
        },
        success: {
          DEFAULT: v('success'), // emerald-500
          hover: v('success-hover'), // hover:bg-emerald-600
          fg: v('success-fg'), // text-emerald-500 dark:text-emerald-400
          soft: fixed('success-soft'), // bg-green-50 dark:bg-green-500/10
        },
        info: {
          DEFAULT: v('info'), // blue-500
          fg: v('info-fg'), // text-blue-600 dark:text-blue-400
          soft: fixed('info-soft'), // bg-blue-50 dark:bg-blue-500/10
        },

        // ── Extended tokens (palette cleanup pass). All plain RGB, so opacity
        // modifiers work. Values per theme are documented in index.css.
        // (surface-*, line-*, fg-*, danger-*, warning-* additions live in
        // their groups above.)
        overlay: v('overlay'), // gray-950 both
        inverse: {
          DEFAULT: v('inverse'), // gray-900 | white
          hover: v('inverse-hover'), // gray-700 | gray-100
          'hover-subtle': v('inverse-hover-subtle'), // gray-800 | gray-100
        },
        'on-inverse': v('on-inverse'), // white | gray-900
        tooltip: v('tooltip'), // gray-900 | gray-700
        grabber: v('grabber'), // gray-300 | gray-700
        video: {
          DEFAULT: v('video'), // gray-900 | black
          icon: v('video-icon'), // gray-600 | gray-700
          fg: v('video-fg'), // gray-500 | gray-600
        },
        player: v('player'), // gray-950 both

        swatch: {
          border: v('swatch-border'), // white | gray-700
          ring: v('swatch-ring'), // gray-200 | gray-600
        },
        'indicator-hover': v('indicator-hover'), // gray-400 | gray-500
        spinner: {
          track: v('spinner-track'), // gray-300 both
          head: v('spinner-head'), // gray-600 both
        },

        'clock-hand': {
          DEFAULT: v('clock-hand'), // gray-800 | white
          minute: v('clock-hand-minute'), // gray-700 | gray-200
        },

        overdue: {
          bg: v('overdue-bg'), // red-50 | red-500
          line: v('overdue-line'), // red-200 | red-500
          badge: v('overdue-badge'), // red-100 | red-500
        },
        valid: v('valid'), // green-500 both
        'offline-bg': v('offline-bg'), // amber-50 | gray-900
        'success-callout': {
          DEFAULT: v('success-callout'), // emerald-50 | emerald-500
          fg: v('success-callout-fg'), // emerald-700 | emerald-400
        },

        timer: {
          break: v('timer-break'), // emerald-400 both
          track: v('timer-track'), // gray-200 | white
          dot: v('timer-dot'), // gray-300 | white
          meta: v('timer-meta'), // gray-400 | white
          'meta-hover': v('timer-meta-hover'), // gray-700 | white
        },

        streak: {
          miss: v('streak-miss'), // red-500 both
          'miss-fg': v('streak-miss-fg'), // red-400 both
          'idle-fg': v('streak-idle-fg'), // gray-300 | gray-700
          milestone: v('streak-milestone'), // yellow-400 both
          'milestone-fg': v('streak-milestone-fg'), // yellow-500 both
          risk: v('streak-risk'), // orange-500 both
          'risk-fg': v('streak-risk-fg'), // orange-600 | orange-400
          'risk-soft': v('streak-risk-soft'), // orange-50 | orange-500
          flame: v('streak-flame'), // orange-400 both
        },
        xp: v('xp'), // yellow-500 both
        reward: {
          DEFAULT: v('reward'), // yellow-400 both
          deep: v('reward-deep'), // yellow-600 both
          line: v('reward-line'), // yellow-200 | yellow-800
        },
        favorite: {
          DEFAULT: v('favorite'), // yellow-400 both
          fg: v('favorite-fg'), // yellow-500 both
        },
        trophy: v('trophy'), // amber-500 both
        'icon-notes': v('icon-notes'), // amber-500 both
        'deadline-soon': v('deadline-soon'), // orange-500 both
        strength: {
          fair: v('strength-fair'), // orange-400 both
          good: v('strength-good'), // yellow-400 both
          'good-fg': v('strength-good-fg'), // yellow-500 both
        },

        announce: {
          mid: v('announce-mid'), // teal-500 both
          end: v('announce-end'), // blue-500 both
        },
        'hero-glow': {
          DEFAULT: v('hero-glow'), // green-100 | accent-600
          cool: v('hero-glow-cool'), // blue-100 | blue-600
          fresh: v('hero-glow-fresh'), // emerald-100 | emerald-600
        },
        'showcase-glow': v('showcase-glow'), // green-200 | accent-600
        feature: {
          'line-hover': v('feature-line-hover'), // green-200 | accent-800
          tile: v('feature-tile'), // green-50 | accent-900
          'tile-line': v('feature-tile-line'), // green-100 | accent-800
        },
      },
      boxShadow: {
        // Landing app-preview frame (was an arbitrary shadow-[...] pair).
        showcase: '0 32px 80px -12px rgba(0,0,0,0.13), 0 0 0 1px rgba(0,0,0,0.04)',
        'showcase-dark': '0 32px 80px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)',
        glow: '0 0 8px rgb(var(--accent-500) / 0.5)', // live/playing indicator
      },
      transitionTimingFunction: {
        // Emil Kowalski curves. `ease-out` for enter/exit and hover/press,
        // `ease-in-out` for on-screen movement. (No existing code used the
        // Tailwind defaults of these two names.)
        out: 'cubic-bezier(0.23, 1, 0.32, 1)',
        'in-out': 'cubic-bezier(0.77, 0, 0.175, 1)',
        drawer: 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
    },
  },
  plugins: [],
};
