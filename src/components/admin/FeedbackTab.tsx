import { FOCUS_RING } from '../ui/focus';
import FeedbackEntryCard from './FeedbackEntryCard';
import type { FeedbackFilter } from './adminUtils';
import type { AdminFeedbackStats } from '../../services/admin';
import type { FeedbackEntry } from '../../types/domain';

interface FeedbackTabProps {
  feedbackStats: AdminFeedbackStats;
  filteredFeedback: FeedbackEntry[];
  feedbackFilter: FeedbackFilter;
  onFilterChange: (filter: FeedbackFilter) => void;
  deletingId: string | null;
  onDelete: (id: string) => void;
}

/** Feedback tab: All / Bugs / Ideas filter and the list of entries. */
export default function FeedbackTab({
  feedbackStats,
  filteredFeedback,
  feedbackFilter,
  onFilterChange,
  deletingId,
  onDelete,
}: FeedbackTabProps) {
  return (
    <div className="space-y-5">
      {/* Filter tabs */}
      <div className="flex gap-1 p-1 bg-surface-subtle dark:bg-surface-subtle/60 rounded-xl w-fit" role="group" aria-label="Filter feedback">
        {([
          { key: 'all',        label: `All`,        count: feedbackStats.entries.length },
          { key: 'bug',        label: `Bugs`,       count: feedbackStats.bugCount },
          { key: 'suggestion', label: `Ideas`,      count: feedbackStats.suggestionCount },
        ] satisfies { key: FeedbackFilter; label: string; count: number }[]).map(({ key, label, count }) => (
          <button
            key={key}
            type="button"
            aria-pressed={feedbackFilter === key}
            onClick={() => onFilterChange(key)}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-[background-color,color,box-shadow] duration-150 ease-out ${FOCUS_RING} ${
              feedbackFilter === key
                ? 'bg-surface-selected text-fg shadow-sm'
                : 'text-fg-muted hover:text-fg-label'
            }`}
          >
            {label}
            <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full tabular-nums ${
              feedbackFilter === key
                ? 'bg-accent-500/10 text-accent-fg'
                : 'bg-surface-strong text-fg-subtle'
            }`}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {filteredFeedback.length === 0 ? (
        <div className="text-center py-16 bg-surface rounded-2xl border border-line">
          <p className="text-sm text-fg-subtle">No feedback yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFeedback.map((entry, idx) => (
            <FeedbackEntryCard
              key={entry.id}
              entry={entry}
              idx={idx}
              deleting={deletingId === entry.id}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
