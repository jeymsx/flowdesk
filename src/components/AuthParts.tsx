import { Link } from 'react-router-dom';
import LogoIcon from './LogoIcon';
import { BRAND } from './ui/colors';
import { FOCUS_RING_OFFSET_APP as FOCUS_RING } from './ui/focus';
import type { InputHTMLAttributes, ReactNode } from 'react';

// Pieces shared by Login and Signup.


/** Text input look for the auth forms (white card inputs, not the in-app Input primitive). */
export const AUTH_INPUT_CLASS =
  'w-full px-3 py-2.5 bg-surface border border-line-heavy rounded-lg text-fg placeholder-fg-subtle ' +
  'focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent transition-shadow';

export const AUTH_LABEL_CLASS = 'block text-sm font-medium text-fg-secondary mb-1.5';

export const AUTH_SUBMIT_CLASS =
  'w-full py-2.5 bg-accent-500 hover:bg-accent-600 disabled:opacity-50 text-on-accent font-semibold rounded-lg ' +
  'transition-[background-color,opacity,transform] duration-150 ease-out enabled:active:scale-[0.97] ' + FOCUS_RING;

export function AuthLogoLink() {
  return (
    <Link
      to="/"
      aria-label="FlowDesk home"
      className={`inline-flex items-center justify-center w-12 h-12 bg-accent-500 rounded-xl shadow-sm hover:scale-105 active:scale-[0.97] transition-transform duration-150 ease-out mb-4 ${FOCUS_RING}`}
    >
      <LogoIcon className="w-6 h-6 text-white" strokeWidth={2.5} />
    </Link>
  );
}

interface EyeIconProps {
  open: boolean;
}

function EyeIcon({ open }: EyeIconProps) {
  return open ? (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  );
}

/**
 * Password field with a show/hide toggle. `inputClassName` replaces the
 * default input look (Signup's confirm field swaps border colors).
 */
interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type' | 'className'> {
  id: string;
  visible: boolean;
  onToggleVisible: () => void;
  inputClassName?: string;
}

export function PasswordInput({ id, visible, onToggleVisible, inputClassName, ...inputProps }: PasswordInputProps) {
  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        className={inputClassName ?? `${AUTH_INPUT_CLASS} pr-10`}
        {...inputProps}
      />
      <button
        type="button"
        onClick={onToggleVisible}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        aria-controls={id}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded text-fg-icon hover:text-fg-control transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
      >
        <EyeIcon open={visible} />
      </button>
    </div>
  );
}

interface FormMessageProps {
  children: ReactNode;
}

export function FormError({ children }: FormMessageProps) {
  return (
    <div role="alert" className="p-3 rounded-lg bg-danger-soft border border-danger-line text-danger-fg-strong text-sm break-words [overflow-wrap:anywhere]">
      {children}
    </div>
  );
}

export function FormInfo({ children }: FormMessageProps) {
  return (
    <div role="status" className="p-3 rounded-lg bg-accent-500/10 border border-accent-500/20 text-accent-fg text-sm break-words [overflow-wrap:anywhere]">
      {children}
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="relative flex items-center gap-3">
      <div className="flex-1 h-px bg-line" aria-hidden="true" />
      <span className="text-xs text-fg-subtle">or</span>
      <div className="flex-1 h-px bg-line" aria-hidden="true" />
    </div>
  );
}

interface GoogleButtonProps {
  loading: boolean;
  onClick: () => void;
}

export function GoogleButton({ loading, onClick }: GoogleButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={`w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-surface border border-line-heavy rounded-lg text-sm font-medium text-fg-secondary hover:bg-surface-muted disabled:opacity-50 transition-[background-color,opacity,transform] duration-150 ease-out enabled:active:scale-[0.97] ${FOCUS_RING}`}
    >
      <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
        <path fill={BRAND.google.blue} d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill={BRAND.google.green} d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill={BRAND.google.yellow} d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
        <path fill={BRAND.google.red} d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
      {loading ? 'Redirecting...' : 'Continue with Google'}
    </button>
  );
}

const FOOTER_LINK = `rounded-sm hover:text-fg-control transition-colors ${FOCUS_RING}`;

export function AuthFooter() {
  return (
    <div className="py-6 flex items-center justify-center gap-6 text-xs text-fg-subtle">
      <Link to="/terms" className={FOOTER_LINK}>Terms</Link>
      <Link to="/privacy" className={FOOTER_LINK}>Privacy</Link>
      <Link to="/changelog" className={FOOTER_LINK}>Changelog</Link>
    </div>
  );
}
