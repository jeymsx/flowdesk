import { motion } from 'framer-motion';
import { DURATION, EASE_OUT } from '../ui/motion';
import { FOCUS_RING } from '../ui/focus';
import { timeAgo } from './adminUtils';
import type { FeedbackEntry } from '../../types/domain';

interface FeedbackEntryCardProps {
  entry: FeedbackEntry;
  /** Position in the list; staggers the entrance (capped at 8). */
  idx: number;
  deleting: boolean;
  onDelete: (id: string) => void;
}

/** One feedback entry: type badge, author, age, message and a hover delete button. */
export default function FeedbackEntryCard({ entry, idx, deleting, onDelete }: FeedbackEntryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.base, ease: EASE_OUT, delay: Math.min(idx, 8) * 0.03 }}
      className="group bg-surface rounded-2xl border border-line p-5"
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-3 flex-wrap min-w-0">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
            entry.type === 'bug'
              ? 'bg-danger-soft text-danger-fg-strong'
              : 'bg-accent-500/10 text-accent-fg'
          }`}>
            {entry.type === 'bug'
              ? <svg className="w-3 h-3" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              : <svg className="w-3 h-3" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
            }
            {entry.type === 'bug' ? 'Bug' : 'Idea'}
          </span>
          <span className="text-sm font-medium text-fg truncate max-w-[12rem]" title={entry.profiles?.username || undefined}>@{entry.profiles?.username || 'anonymous'}</span>
          <span className="text-xs text-fg-subtle">{timeAgo(entry.created_at)}</span>
        </div>
        <button
          type="button"
          onClick={() => onDelete(entry.id)}
          disabled={deleting}
          aria-label="Delete feedback"
          className={`opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 p-1.5 rounded-lg hover:bg-danger-soft text-fg-faint hover:text-danger transition-[opacity,background-color,color] duration-150 ease-out disabled:opacity-50 shrink-0 ${FOCUS_RING}`}
        >
          <svg className="w-4 h-4" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
      <p className="text-sm text-fg-body leading-relaxed break-words [overflow-wrap:anywhere]">"{entry.message}"</p>
    </motion.div>
  );
}
