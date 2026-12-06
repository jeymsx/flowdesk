import { useId } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal, IconButton, CloseIcon } from './ui';
import { FOCUS_RING_OFFSET } from './ui/focus';

const PRESS =
  'transition-[background-color,transform] duration-150 ease-out active:scale-[0.97] ' + FOCUS_RING_OFFSET;

interface DemoSignupPromptProps {
  onClose: () => void;
}

export default function DemoSignupPrompt({ onClose }: DemoSignupPromptProps) {
  const navigate = useNavigate();
  const titleId = useId();

  const go = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <Modal onClose={onClose} labelledBy={titleId} zIndex="z-dialog" className="max-w-sm">
      {/* Accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600" aria-hidden="true" />

      <div className="p-6">
        {/* Close */}
        <div className="flex justify-end mb-2">
          <IconButton label="Close" size="sm" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </div>

        {/* Icon */}
        <div className="flex justify-center mb-4" aria-hidden="true">
          <div className="w-12 h-12 rounded-full bg-accent-500/10 flex items-center justify-center">
            <svg className="w-6 h-6 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
        </div>

        {/* Text */}
        <div className="text-center mb-6">
          <h3 id={titleId} className="text-base font-semibold text-fg mb-1">
            This widget requires an account
          </h3>
          <p className="text-sm text-fg-muted">
            Sign up free — no credit card required.
          </p>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => go('/signup')}
            className={`w-full py-2.5 bg-accent-500 hover:bg-accent-600 text-on-accent text-sm font-semibold rounded-lg ${PRESS}`}
          >
            Create free account
          </button>
          <button
            type="button"
            onClick={() => go('/login')}
            className={`w-full py-2.5 border border-line-strong hover:bg-surface-muted text-fg-control text-sm font-medium rounded-lg ${PRESS}`}
          >
            Sign in
          </button>
        </div>
      </div>
    </Modal>
  );
}
