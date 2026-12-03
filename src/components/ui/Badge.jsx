const TONES = {
  // bg-accent-500/10 text-accent-600 dark:text-accent-400 border border-accent-500/20
  accent: 'bg-accent-500/10 text-accent-fg border border-accent-500/20',
  // bg-accent-500 text-white
  solid: 'bg-accent-500 text-white',
  // bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400
  neutral: 'bg-surface-subtle text-fg-muted',
  danger: 'bg-danger-soft text-danger-fg',
  warning: 'bg-warning-soft text-warning-fg',
  success: 'bg-success-soft text-success-fg',
  info: 'bg-info-soft text-info-fg',
};

/**
 * Small pill: `px-1.5 py-0.5 rounded-full text-[10px] font-semibold leading-none`.
 * Purely visual; put meaning in the surrounding text or add an aria-label.
 */
export default function Badge({ tone = 'accent', className = '', children, ...rest }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold leading-none ${TONES[tone] || TONES.accent} ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
}
