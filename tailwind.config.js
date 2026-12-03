/** @type {import('tailwindcss').Config} */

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
          fg: v('accent-fg'), // text-accent-600 dark:text-accent-400
        },

        app: v('app-bg'), // bg-gray-50 dark:bg-gray-950
        canvas: v('canvas'), // bg-white dark:bg-gray-950
        surface: {
          DEFAULT: v('surface'), // bg-white dark:bg-gray-900
          muted: v('surface-muted'), // bg-gray-50 dark:bg-gray-800
          subtle: v('surface-subtle'), // bg-gray-100 dark:bg-gray-800
          strong: v('surface-strong'), // bg-gray-200 dark:bg-gray-700
          'hover-soft': fixed('surface-hover-soft'), // bg-gray-50 dark:bg-gray-800/50
        },
        scrim: v('scrim'), // bg-black/50 overlays

        line: {
          DEFAULT: v('line'), // border-gray-200 dark:border-gray-800
          subtle: v('line-subtle'), // border-gray-100 dark:border-gray-800
          strong: v('line-strong'), // border-gray-200 dark:border-gray-700
          heavy: v('line-heavy'), // border-gray-300 dark:border-gray-600
        },

        fg: {
          DEFAULT: v('fg'), // text-gray-900 dark:text-white
          soft: v('fg-soft'), // text-gray-800 dark:text-gray-200
          secondary: v('fg-secondary'), // text-gray-700 dark:text-gray-300
          muted: v('fg-muted'), // text-gray-500 dark:text-gray-400
          subtle: v('fg-subtle'), // text-gray-400 dark:text-gray-500
          dim: v('fg-dim'), // text-gray-400 dark:text-gray-600
          faint: v('fg-faint'), // text-gray-300 dark:text-gray-600
          placeholder: v('fg-placeholder'), // placeholder-gray-400
          icon: v('fg-icon'), // text-gray-400 (no dark variant)
          'icon-hover': v('fg-icon-hover'), // hover:text-gray-700 dark:hover:text-white
        },

        danger: {
          DEFAULT: v('danger'), // bg-red-500 / text-red-500
          hover: v('danger-hover'), // hover:bg-red-600
          fg: v('danger-fg'), // text-red-500 dark:text-red-400
          soft: fixed('danger-soft'), // bg-red-50 dark:bg-red-500/10
          'soft-hover': fixed('danger-soft-hover'), // bg-red-100 dark:bg-red-500/20
          line: fixed('danger-line'), // border-red-200 dark:border-red-500/20
        },
        warning: {
          DEFAULT: v('warning'), // amber-500
          fg: v('warning-fg'), // text-amber-600 dark:text-amber-400
          soft: fixed('warning-soft'), // bg-amber-50 dark:bg-amber-500/10
          line: fixed('warning-line'), // border-amber-200 dark:border-amber-500/20
        },
        success: {
          DEFAULT: v('success'), // emerald-500
          hover: v('success-hover'), // hover:bg-emerald-600
          fg: v('success-fg'), // text-emerald-500 dark:text-emerald-400
          soft: fixed('success-soft'), // bg-green-50 dark:bg-green-500/10
          line: fixed('success-line'), // border-green-100 dark:border-green-500/20
        },
        info: {
          DEFAULT: v('info'), // blue-500
          fg: v('info-fg'), // text-blue-600 dark:text-blue-400
          soft: fixed('info-soft'), // bg-blue-50 dark:bg-blue-500/10
          line: fixed('info-line'), // border-blue-100 dark:border-blue-500/20
        },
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
