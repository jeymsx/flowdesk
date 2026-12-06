import { useId, type RefObject } from 'react';
import { motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { Button } from '../../components/ui';
import { DURATION } from '../../components/ui/motion';
import { PRESS } from './constants';
import { FOCUS_RING } from '../../components/ui/focus';

interface SignOutDialogProps {
  panelRef: RefObject<HTMLDivElement>;
  onCancel: () => void;
  onConfirm: () => void;
}

// Sign out confirmation modal (portal).
export default function SignOutDialog({ panelRef, onCancel, onConfirm }: SignOutDialogProps) {
  const titleId = useId();
  const descId = useId();

  return createPortal(
    <div className="fixed inset-0 z-dialog flex items-center justify-center p-4" onClick={onCancel}>
      <div className="absolute inset-0 bg-scrim/40 backdrop-blur-sm" aria-hidden="true" />
      <motion.div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        tabIndex={-1}
        aria-labelledby={titleId}
        aria-describedby={descId}
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', bounce: 0.15, duration: DURATION.base }}
        className="relative bg-surface rounded-2xl shadow-xl w-full max-w-xs border border-line p-6 focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-surface-subtle flex items-center justify-center shrink-0" aria-hidden="true">
            <svg className="w-5 h-5 text-fg-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </div>
          <div>
            <h3 id={titleId} className="text-sm font-bold text-fg">Sign out?</h3>
            <p id={descId} className="text-xs text-fg-muted mt-0.5 leading-relaxed">
              You'll need to sign back in to access your dashboard and progress.
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" size="md" className="flex-1" onClick={onCancel}>
            Cancel
          </Button>
          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 py-2 rounded-xl bg-inverse hover:bg-inverse-hover text-on-inverse text-sm font-semibold ${PRESS} ${FOCUS_RING} focus-visible:ring-offset-2 focus-visible:ring-offset-surface`}
          >
            Sign out
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
