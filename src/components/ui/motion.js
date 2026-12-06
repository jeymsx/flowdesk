// @ts-check
// Motion tokens. Interface motion stays at or under 300ms; only the landing
// page's one-off entrances use `entrance`. Reduced motion is handled globally
// (MotionConfig reducedMotion="user" in App.jsx and the CSS rule in index.css).
export const EASE_OUT = [0.23, 1, 0.32, 1];
export const EASE_OUT_CSS = 'cubic-bezier(0.23, 1, 0.32, 1)';

// Seconds, for framer-motion. Tailwind classes use the matching
// duration-150 / duration-200 / duration-300.
export const DURATION = {
  fast: 0.15,     // press, hover, small toggles
  base: 0.2,      // popovers, menus, list items
  slow: 0.3,      // modals, sheets, panels
  entrance: 0.5,  // landing page section entrances
};
