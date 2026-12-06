import type { ReactNode } from 'react';

interface WidgetTitleProps {
  /** Gap between the icon, title and any badge; the calendar's header is tighter. */
  gap?: 'gap-2' | 'gap-1.5';
  /** The icon (w-4 h-4 text-accent-fg svg), the title text and an optional count badge. */
  children: ReactNode;
}

/**
 * A widget's title in its header row:
 * `font-semibold text-fg flex items-center gap-2 text-sm` on an h3.
 */
export default function WidgetTitle({ gap = 'gap-2', children }: WidgetTitleProps) {
  return <h3 className={`font-semibold text-fg flex items-center ${gap} text-sm`}>{children}</h3>;
}
