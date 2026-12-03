import { forwardRef } from 'react';

const BASE =
  'inline-flex items-center justify-center shrink-0 rounded-lg ' +
  'transition-[background-color,color,transform] duration-150 ease-out ' +
  'enabled:active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500';

const VARIANTS = {
  // text-gray-400 hover:text-gray-700 dark:hover:text-white
  // hover:bg-gray-100 dark:hover:bg-gray-800
  default: 'text-fg-icon hover:text-fg-icon-hover hover:bg-surface-subtle',
  // text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10
  danger: 'text-fg-icon hover:text-danger hover:bg-danger-soft',
};

const SIZES = {
  sm: 'p-1', // widget headers, inline rows
  md: 'p-1.5', // modal / panel close buttons
};

/**
 * Icon-only button. `label` is required: it becomes aria-label and, unless
 * title={false}, the native tooltip. Children are the icon (hidden from
 * assistive tech), e.g. <svg className="w-4 h-4" ...>.
 */
const IconButton = forwardRef(function IconButton(
  { label, variant = 'default', size = 'md', title, type = 'button', className = '', children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={title === false ? undefined : (title ?? label)}
      className={`${BASE} ${VARIANTS[variant] || VARIANTS.default} ${SIZES[size] || SIZES.md} ${className}`}
      {...rest}
    >
      <span aria-hidden="true" className="contents">{children}</span>
    </button>
  );
});

export default IconButton;
