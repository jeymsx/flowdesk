// Shared interaction classes. Import these instead of redefining them per file.

// Keyboard focus ring. index.css also gives every focusable element a default
// :focus-visible outline, so a control without these classes is still visible.
export const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500';
// Filled controls: offset the ring so it doesn't sit on the fill.
export const FOCUS_RING_OFFSET = `${FOCUS_RING} focus-visible:ring-offset-2 focus-visible:ring-offset-surface`;
// Controls on the app background (auth and public pages).
export const FOCUS_RING_OFFSET_APP = `${FOCUS_RING} focus-visible:ring-offset-2 focus-visible:ring-offset-app`;
// Controls on the landing page background.
export const FOCUS_RING_OFFSET_CANVAS = `${FOCUS_RING} focus-visible:ring-offset-2 focus-visible:ring-offset-canvas`;
// Press feedback.
export const PRESS = 'active:scale-[0.97] motion-reduce:transform-none';
