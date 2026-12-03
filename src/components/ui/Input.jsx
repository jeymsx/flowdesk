import { forwardRef, useId } from 'react';

// bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl
// text-sm text-gray-900 dark:text-white placeholder-gray-400
// focus:outline-none focus:ring-2 focus:ring-accent-500
const FIELD =
  'w-full px-3 bg-surface-muted border border-line-strong rounded-xl text-fg placeholder-fg-placeholder ' +
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ' +
  'disabled:opacity-50 disabled:cursor-not-allowed dark:[color-scheme:dark] ' +
  'transition-[box-shadow,border-color] duration-150 ease-out';

const SIZES = {
  sm: 'py-1.5 text-sm',
  md: 'py-2 text-sm',
  lg: 'py-2.5 text-sm',
};

/** Field label: visible small caption, or sr-only when hideLabel. */
function FieldLabel({ htmlFor, hideLabel, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className={hideLabel ? 'sr-only' : 'block text-xs font-medium text-fg-secondary mb-1'}
    >
      {children}
    </label>
  );
}

/**
 * Text input with the app's standard field look. `label` is required for
 * accessibility; pass hideLabel to render it sr-only (most in-widget inputs).
 * Extra props go to the <input>. Use `className` for the input itself and
 * `wrapperClassName` for the outer div.
 */
export const Input = forwardRef(function Input(
  { label, hideLabel = false, size = 'md', id, className = '', wrapperClassName = '', ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <div className={wrapperClassName}>
      {label && <FieldLabel htmlFor={inputId} hideLabel={hideLabel}>{label}</FieldLabel>}
      <input ref={ref} id={inputId} className={`${FIELD} ${SIZES[size] || SIZES.md} ${className}`} {...rest} />
    </div>
  );
});

/** Multi-line variant (resize-none, same look). */
export const Textarea = forwardRef(function Textarea(
  { label, hideLabel = false, size = 'md', id, className = '', wrapperClassName = '', ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <div className={wrapperClassName}>
      {label && <FieldLabel htmlFor={inputId} hideLabel={hideLabel}>{label}</FieldLabel>}
      <textarea ref={ref} id={inputId} className={`${FIELD} resize-none ${SIZES[size] || SIZES.md} ${className}`} {...rest} />
    </div>
  );
});

export default Input;
