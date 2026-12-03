const SIZES = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
  xl: 'w-8 h-8',
};

const TONES = {
  // border-2 border-accent-500 border-t-transparent (most common)
  accent: 'border-accent-500 border-t-transparent',
  // border-2 border-accent-500/20 border-t-accent-500
  track: 'border-accent-500/20 border-t-accent-500',
  // inherits text color (inside buttons)
  current: 'border-current border-t-transparent',
};

/**
 * Ring spinner, reproducing `w-5 h-5 border-2 border-accent-500
 * border-t-transparent rounded-full animate-spin`.
 *
 * label: accessible text (default "Loading"). Pass label={null} when the
 * spinner sits inside something that already announces state (e.g. a busy
 * Button), which makes it aria-hidden.
 */
export default function Spinner({ size = 'md', tone = 'accent', label = 'Loading', className = '' }) {
  const a11y = label ? { role: 'status', 'aria-label': label } : { 'aria-hidden': true };
  return (
    <span
      {...a11y}
      className={`inline-block shrink-0 border-2 rounded-full animate-spin ${SIZES[size] || SIZES.md} ${TONES[tone] || TONES.accent} ${className}`}
    />
  );
}
