import { useId, useRef, useState, type FormEvent } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useAuthStore } from '../store/authStore';
import { useProfileStore } from '../store/profileStore';
import { useUIStore } from '../store/uiStore';
import { validateUsername, USERNAME_MAX } from '../services/profiles';
import { Modal, IconButton, CloseIcon, Spinner } from './ui';
import type { UsernameProblem } from '../types/domain';

const RULE_HINT = 'Letters, numbers and _ only';
const ERRORS: Record<UsernameProblem, string> = {
  short: 'At least 3 characters',
  long: `Max ${USERNAME_MAX} characters`,
  chars: RULE_HINT,
};

function validate(value: string): string | null {
  if (!value) return null;
  const code = validateUsername(value);
  return code ? ERRORS[code] : 'ok';
}

export default function UsernameModal() {
  const user = useAuthStore((s) => s.user);
  const { updateUsername, profile } = useProfileStore(
    useShallow((s) => ({ updateUsername: s.updateUsername, profile: s.profile }))
  );
  const setShowUsernameModal = useUIStore((s) => s.setShowUsernameModal);
  const titleId = useId();
  const hintId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const isChange = !!(profile?.username);
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const status = validate(username.trim());
  const isValid = status === 'ok';
  const showInvalid = status && status !== 'ok' && username.trim();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!isValid) return;
    setError('');
    setLoading(true);
    try {
      // The modal is only mounted for a signed-in user; same TypeError as before if not.
      await updateUsername(user!.id, trimmed);
      setShowUsernameModal(false);
    } catch (caught) {
      // Supabase/PostgREST error shape (or anything else thrown).
      const err = caught as { code?: string; message?: string } | null | undefined;
      setError(
        err?.code === '23505' || err?.message?.includes('unique')
          ? 'That username is already taken'
          : 'Could not save username. Try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const close = () => setShowUsernameModal(false);

  return (
    <Modal
      // First-time setup is mandatory: no Escape / scrim close.
      onClose={isChange ? close : undefined}
      closeOnOverlay={isChange}
      labelledBy={titleId}
      initialFocusRef={inputRef}
      overlayClassName="bg-scrim/60 backdrop-blur-sm"
      className="max-w-sm"
    >
      {/* Top accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600" aria-hidden="true" />

      <div className="p-6 space-y-5">
        {/* Close */}
        {isChange && (
          <IconButton label="Close" onClick={close} className="absolute top-4 right-4">
            <CloseIcon />
          </IconButton>
        )}

        {/* Header */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-14 h-14 rounded-2xl bg-accent-500/10 flex items-center justify-center" aria-hidden="true">
            <svg className="w-7 h-7 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div>
            <h2 id={titleId} className="text-xl font-bold text-fg">
              {isChange ? 'Change username' : 'Choose a username'}
            </h2>
            <p className="text-sm text-fg-muted mt-1">
              {isChange
                ? 'Your display name across FlowDesk'
                : 'Pick a name to display on your FlowDesk'}
            </p>
          </div>
        </div>

        {/* Current username chip */}
        {isChange && profile.username && (
          <div className="flex items-center justify-center gap-2 min-w-0">
            <span className="text-xs text-fg-subtle shrink-0">Current:</span>
            <span className="px-2.5 py-1 rounded-full bg-surface-subtle text-xs font-semibold text-fg-secondary truncate">
              @{profile.username}
            </span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {error && (
            <div role="alert" className="flex items-start gap-2 p-3 rounded-xl bg-danger-soft border border-danger-line">
              <svg className="w-4 h-4 text-danger shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-danger-fg-strong">{error}</p>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-fg-subtle font-medium text-base select-none" aria-hidden="true">@</span>
              <input
                ref={inputRef}
                type="text"
                aria-label="Username"
                aria-describedby={hintId}
                aria-invalid={showInvalid ? true : undefined}
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value.slice(0, USERNAME_MAX))}
                placeholder="your_username"
                className="w-full pl-8 pr-10 py-3 bg-surface-muted border border-line-strong rounded-xl text-fg placeholder-fg-placeholder focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent font-medium text-base transition-[border-color,box-shadow] duration-150 ease-out"
              />
              {/* Valid check icon */}
              {isValid && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-accent-fg" aria-hidden="true">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              )}
              {/* Inline validation hint */}
              {showInvalid && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-danger-subtle" aria-hidden="true">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </span>
              )}
            </div>
            <div className="flex items-center justify-between px-1">
              <p id={hintId} className="text-xs text-fg-subtle">
                {showInvalid
                  ? <span className="text-danger-subtle">{status}</span>
                  : RULE_HINT}
              </p>
              <p className={`text-xs tabular-nums ${username.length >= USERNAME_MAX ? 'text-danger-subtle' : 'text-fg-subtle'}`}>
                {username.length}/{USERNAME_MAX}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !isValid}
            className="w-full py-3 bg-accent-500 hover:bg-accent-600 disabled:opacity-50 disabled:cursor-not-allowed text-on-accent font-semibold rounded-xl transition-[background-color,transform] duration-150 ease-out enabled:active:scale-[0.97] flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            {loading ? (
              <>
                <Spinner size="sm" tone="current" label={null} />
                Saving…
              </>
            ) : (
              isChange ? 'Save changes' : 'Set username'
            )}
          </button>
        </form>
      </div>
    </Modal>
  );
}
