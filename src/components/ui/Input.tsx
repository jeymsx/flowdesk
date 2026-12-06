import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';

// bg-surface-muted border border-line-strong rounded-xl
// text-sm text-fg placeholder-fg-placeholder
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
} as const;

type FieldSize = keyof typeof SIZES;

interface FieldProps {
  label?: ReactNode;
  hideLabel?: boolean;
  size?: FieldSize;
  wrapperClassName?: string;
}

export type InputProps = FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>;
export type TextareaProps = FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>;

/** Field label: visible small caption, or sr-only when hideLabel. */
function FieldLabel({ htmlFor, hideLabel, children }: { htmlFor: string; hideLabel: boolean; children: ReactNode }) {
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
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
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
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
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
