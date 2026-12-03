import { forwardRef } from 'react';
import Spinner from './Spinner';

const BASE =
  'inline-flex items-center justify-center gap-2 select-none ' +
  'transition-[background-color,border-color,color,opacity,transform] duration-150 ease-out ' +
  'enabled:active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ' +
  'focus-visible:ring-offset-2 focus-visible:ring-offset-surface';

const VARIANTS = {
  // bg-accent-500 hover:bg-accent-600 text-white font-semibold
  primary: 'bg-accent-500 hover:bg-accent-600 text-white font-semibold',
  // border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300
  // hover:bg-gray-50 dark:hover:bg-gray-800 font-medium
  secondary: 'border border-line-strong text-fg-secondary hover:bg-surface-muted font-medium',
  // bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700
  // text-gray-700 dark:text-gray-300 font-medium
  soft: 'bg-surface-subtle hover:bg-surface-strong text-fg-secondary font-medium',
  // text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800
  // hover:text-gray-900 dark:hover:text-white font-medium
  ghost: 'text-fg-muted hover:bg-surface-subtle hover:text-fg font-medium',
  // bg-red-500 hover:bg-red-600 text-white font-semibold
  danger: 'bg-danger hover:bg-danger-hover text-white font-semibold',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2 text-sm rounded-xl',
  lg: 'px-5 py-2.5 text-sm rounded-xl',
};

/**
 * Text button. The default (primary, lg) reproduces the app's dominant
 * `py-2.5 bg-accent-500 hover:bg-accent-600 disabled:opacity-40 text-white
 * text-sm font-semibold rounded-xl` button. Use className for width
 * (`w-full`, `flex-1`) and one-off spacing.
 */
const Button = forwardRef(function Button(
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
