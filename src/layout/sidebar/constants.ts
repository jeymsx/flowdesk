import type { UsernameProblem } from '../../types/domain';

// Keyboard focus ring for rows/buttons inside the sidebar and its popovers.
export const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500';
export const PRESS = 'transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97]';

export const USERNAME_ERRORS: Record<UsernameProblem, string> = {
  short: 'At least 3 characters',
  long: 'Max 20 characters',
  chars: 'Letters, numbers, underscores only',
};

// Literal classes so Tailwind can see them (no `w-${size}`).
export type IconSize = 4 | 5;
export const ICON_SIZE: Record<IconSize, string> = { 4: 'w-4 h-4', 5: 'w-5 h-5' };

// Collapsible section header button (Widgets, Saved Layouts, Progress).
export const SECTION_TOGGLE_CLS = `w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-surface-muted transition-colors ${FOCUS}`;
export const chevronCls = (open: boolean) => `w-3.5 h-3.5 text-fg-icon transition-transform duration-200 shrink-0 ${open ? 'rotate-90' : ''}`;

