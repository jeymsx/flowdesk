import { FOCUS_RING } from '../ui/focus';

interface AdminHeaderProps {
  loading: boolean;
  onBack: () => void;
  onRefresh: () => void;
}

/** Back link, "Admin · Live" title and the refresh button. */
export default function AdminHeader({ loading, onBack, onRefresh }: AdminHeaderProps) {
  return (
    <div className="mb-10">
      <button
        type="button"
        onClick={onBack}
        className={`inline-flex items-center gap-2 text-sm text-accent-fg hover:underline underline-offset-2 mb-8 rounded transition-colors ${FOCUS_RING}`}
      >
        <svg className="w-4 h-4" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to app
      </button>
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-3xl font-bold text-fg">Admin</h1>
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-accent-500/10 border border-accent-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-500 motion-safe:animate-pulse" aria-hidden="true" />
              <span className="text-xs font-semibold text-accent-fg">Live</span>
            </span>
          </div>
          <p className="text-sm text-fg-muted">FlowDesk dashboard overview</p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className={`p-2 rounded-xl hover:bg-surface-subtle text-fg-icon hover:text-fg-icon-hover transition-[background-color,color,opacity,transform] duration-150 ease-out enabled:active:scale-[0.97] disabled:opacity-50 ${FOCUS_RING}`}
          title="Refresh"
          aria-label="Refresh"
        >
          <svg className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
    </div>
  );
}
