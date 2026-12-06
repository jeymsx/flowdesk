import { useId } from 'react';
import { motion } from 'framer-motion';
import { Spinner } from '../../components/ui';
import { DURATION, EASE_OUT } from '../../components/ui/motion';
import { FOCUS_RING } from '../../components/ui/focus';
import type { UsernameEditState } from './useUsernameEdit';

interface UsernameFieldProps {
  usernameEdit: UsernameEditState;
  username: string;
}

// Username row in the profile modal: current value, or the inline edit form.
export default function UsernameField({ usernameEdit, username }: UsernameFieldProps) {
  const {
    editingUsername, newUsername, setNewUsername, savingUsername, usernameStatus, usernameError,
    handleUsernameSubmit, openUsernameEdit, cancelUsernameEdit,
  } = usernameEdit;
  const hintId = useId();

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-fg-muted">Username</span>
        {!editingUsername && (
          <button type="button" onClick={openUsernameEdit} className={`text-xs font-medium text-accent-fg hover:underline underline-offset-2 rounded transition-colors ${FOCUS_RING}`}>
            Change
          </button>
        )}
      </div>
      {editingUsername ? (
        <motion.form
          onSubmit={handleUsernameSubmit}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.fast, ease: EASE_OUT }}
          className="space-y-2"
        >
          <div className="relative">
            <input
              autoFocus value={newUsername}
              aria-label="New username"
              aria-describedby={hintId}
              aria-invalid={usernameStatus === 'taken' || usernameStatus === 'invalid' || undefined}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="New username…"
              className={`w-full px-3 py-2.5 bg-surface-raised text-fg border rounded-xl text-sm transition-[border-color,box-shadow] duration-150 ease-out focus:outline-none focus:ring-2 ${
                usernameStatus === 'available' ? 'border-valid ring-valid/20'
                : usernameStatus === 'taken' || usernameStatus === 'invalid' ? 'border-danger ring-danger/20'
                : 'border-line-strong focus:border-accent-500 ring-accent-500/20'
              }`}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {usernameStatus === 'checking' && <Spinner size="sm" tone="track" label="Checking availability" />}
              {usernameStatus === 'available' && <svg className="w-4 h-4 text-valid" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <p id={hintId} aria-live="polite" className={`text-xs min-w-0 ${usernameStatus === 'available' ? 'text-valid' : 'text-fg-icon'}`}>
              {usernameError || (usernameStatus === 'available' ? 'Username available' : 'Letters, numbers, underscores')}
            </p>
            <div className="flex gap-2 shrink-0">
              <button type="button" onClick={cancelUsernameEdit} className={`px-3 py-1.5 text-xs text-fg-subtle hover:text-fg-control rounded-lg transition-colors ${FOCUS_RING}`}>Cancel</button>
              <button
                type="submit"
                disabled={savingUsername || usernameStatus !== 'available'}
                className={`px-3 py-1.5 bg-accent-500 text-on-accent text-xs font-medium rounded-lg disabled:opacity-50 transition-[background-color,transform] duration-150 ease-out enabled:active:scale-[0.97] ${FOCUS_RING}`}
              >
                Save
              </button>
            </div>
          </div>
        </motion.form>
      ) : (
        <div className="px-3 py-2.5 bg-surface-hover-soft rounded-xl border border-line-soft dark:border-line-soft/50 flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-fg truncate min-w-0">@{username}</span>
          <svg className="w-3.5 h-3.5 text-fg-icon shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
        </div>
      )}
    </div>
  );
}
