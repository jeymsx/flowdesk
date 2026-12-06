// @ts-check
// Tailwind's default screens, for JS that must agree with the CSS breakpoints.
export const BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280 };

// "Below md": the phone layout. Tailwind's md: is min-width 768px, so the
// phone query must stop at 767.98px or both layouts apply at exactly 768px.
export const BELOW_MD = `(max-width: ${BREAKPOINTS.md - 0.02}px)`;
