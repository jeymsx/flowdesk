import { FOCUS_RING } from '../ui/focus';

interface RestrictedAccessProps {
  onBack: () => void;
}

/** Shown instead of the dashboard when the admin check fails. */
export default function RestrictedAccess({ onBack }: RestrictedAccessProps) {
  return (
    <div className="min-h-screen bg-app flex items-center justify-center p-6">
      <div className="text-center max-w-xs">
        <div className="w-12 h-12 rounded-2xl bg-surface-subtle flex items-center justify-center mx-auto mb-4" aria-hidden="true">
          <svg className="w-5 h-5 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h1 className="text-base font-semibold text-fg mb-1">Restricted access</h1>
        <p className="text-sm text-fg-subtle mb-6">This area is for administrators only.</p>
        <button
          type="button"
          onClick={onBack}
          className={`px-5 py-2.5 bg-inverse text-on-inverse text-sm font-medium rounded-xl hover:opacity-80 transition-[opacity,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING} focus-visible:ring-offset-2 focus-visible:ring-offset-app`}
        >
          Back to app
        </button>
      </div>
    </div>
  );
}
