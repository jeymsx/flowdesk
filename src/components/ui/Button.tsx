import { forwardRef, type ButtonHTMLAttributes } from 'react';
import Spinner from './Spinner';

const BASE =
  'inline-flex items-center justify-center gap-2 select-none ' +
  'transition-[background-color,border-color,color,opacity,transform] duration-150 ease-out ' +
  'enabled:active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ' +
  'focus-visible:ring-offset-2 focus-visible:ring-offset-surface';

const VARIANTS = {
  // bg-accent-500 hover:bg-accent-600 text-on-accent font-semibold
  primary: 'bg-accent-500 hover:bg-accent-600 text-on-accent font-semibold',
  // border (gray-200|gray-700), text gray-700|gray-300,
  // hover bg gray-50|gray-800, font-medium
  secondary: 'border border-line-strong text-fg-secondary hover:bg-surface-muted font-medium',
  // bg gray-100|gray-800, hover bg gray-200|gray-700,
  // text gray-700|gray-300, font-medium
  soft: 'bg-surface-subtle hover:bg-surface-strong text-fg-secondary font-medium',
  // text gray-500|gray-400, hover bg gray-100|gray-800,
  // hover text gray-900|white, font-medium
  ghost: 'text-fg-muted hover:bg-surface-subtle hover:text-fg font-medium',
  // red-500 bg, red-600 on hover, white semibold text
  danger: 'bg-danger hover:bg-danger-hover text-white font-semibold',
} as const;

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2 text-sm rounded-xl',
  lg: 'px-5 py-2.5 text-sm rounded-xl',
} as const;

export type ButtonVariant = keyof typeof VARIANTS;
export type ButtonSize = keyof typeof SIZES;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

/**
 * Text button. The default (primary, lg) reproduces the app's dominant
 * `py-2.5 bg-accent-500 hover:bg-accent-600 disabled:opacity-50 text-on-accent
 * text-sm font-semibold rounded-xl` button. Use className for width
 * (`w-full`, `flex-1`) and one-off spacing.
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'lg', loading = false, disabled, type = 'button', className = '', children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${BASE} ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.lg} ${className}`}
      {...rest}
    >
      {loading && <Spinner size="sm" tone="current" label={null} />}
      {children}
    </button>
  );
});

export default Button;
