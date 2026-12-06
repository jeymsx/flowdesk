// @ts-check
// Page layout. Every public page centres its content in one of these widths
// and uses GUTTER for its side margins, so edges line up between sections.
// Text blocks inside may use a narrower measure (max-w-xl / max-w-2xl).
export const CONTAINER = {
  page: 'w-full max-w-6xl mx-auto',    // header, footer, full-width sections
  content: 'w-full max-w-5xl mx-auto', // app showcase, admin
  narrow: 'w-full max-w-4xl mx-auto',  // step-by-step sections
  prose: 'w-full max-w-3xl mx-auto',   // legal pages, FAQ, changelog, hero copy
};
export const GUTTER = 'px-6';
