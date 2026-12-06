import type { HTMLAttributes, ReactNode } from 'react';

const TONES = {
  // bg-accent-500/10 text-accent-fg border border-accent-500/20
  accent: 'bg-accent-500/10 text-accent-fg border border-accent-500/20',
  // bg-accent-500 text-on-accent
  solid: 'bg-accent-500 text-on-accent',
  // gray-100|gray-800 chip, gray-500|gray-400 text
  neutral: 'bg-surface-subtle text-fg-muted',
  danger: 'bg-danger-soft text-danger-fg',
  warning: 'bg-warning-soft text-warning-fg',
  success: 'bg-success-soft text-success-fg',
  info: 'bg-info-soft text-info-fg',
} as const;

export type BadgeTone = keyof typeof TONES;

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  className?: string;
  children?: ReactNode;
}

/**
 * Small pill: `px-1.5 py-0.5 rounded-full text-xs font-semibold leading-none`.
 * Purely visual; put meaning in the surrounding text or add an aria-label.
 */
export default function Badge({ tone = 'accent', className = '', children, ...rest }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs font-semibold leading-none ${TONES[tone] || TONES.accent} ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
}
