/**
 * Inline error with a retry link, reproducing ErrorBoundary's inline fallback:
 *   wrapper: h-full flex flex-col items-center justify-center gap-2 p-4 text-center
 *   icon:    w-5 h-5 text-fg-faint (warning triangle)
 *   message: text-xs text-fg-subtle
 *   retry:   text-xs text-accent-fg hover:underline underline-offset-2 font-medium
 *
 * Announced to screen readers (role="alert"). Omit onRetry to hide the button.
 */
interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export default function ErrorState({ message = 'Something went wrong', onRetry, retryLabel = 'Retry', className = '' }: ErrorStateProps) {
  return (
    <div role="alert" className={`h-full flex flex-col items-center justify-center gap-2 p-4 text-center ${className}`}>
      <svg className="w-5 h-5 text-fg-faint" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
      </svg>
      <p className="text-xs text-fg-subtle">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="text-xs text-accent-fg hover:underline underline-offset-2 font-medium rounded transition-colors duration-150 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}
