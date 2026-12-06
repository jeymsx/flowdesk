import { FOCUS_RING, PRESS } from '../calendar/calendarUtils';
import { FILTERS, type TaskFilter } from './taskUtils';

export interface TaskFilterBarProps {
  filter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  dateOverride: string;
  onDateOverrideChange: (date: string) => void;
  activeLabel: string | null;
}

/** Today / Upcoming / Past / All tabs plus the specific-date filter. */
export default function TaskFilterBar({ filter, onFilterChange, dateOverride, onDateOverrideChange, activeLabel }: TaskFilterBarProps) {
  return (
    <div className="flex items-center gap-1.5 px-3 pb-2 shrink-0">
      {!dateOverride && FILTERS.map(({ key, label }) => (
        <button
          type="button"
          key={key}
          onClick={() => onFilterChange(key)}
          aria-pressed={filter === key}
          className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${PRESS} ${FOCUS_RING} ${
            filter === key
              ? 'bg-accent-500 text-on-accent'
              : 'bg-surface-subtle text-fg-muted hover:bg-surface-strong'
          }`}
        >
          {label}
        </button>
      ))}
      {dateOverride && (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-accent-500 text-on-accent">
          {activeLabel}
        </span>
      )}

      <div className="flex-1" />

      {/* Date picker */}
      <div className="relative">
        <label
          className={`flex items-center justify-center w-7 h-7 rounded-lg cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent-500 ${
            dateOverride
              ? 'bg-accent-500/15 text-accent-fg'
              : 'hover:bg-surface-subtle text-fg-icon hover:text-fg-icon-hover'
          }`}
          title="Filter by specific date"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <input
            type="date"
            aria-label="Filter by date"
            value={dateOverride}
            onChange={(e) => onDateOverrideChange(e.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer w-full"
          />
        </label>
      </div>
      {dateOverride && (
        <button
          type="button"
          onClick={() => onDateOverrideChange('')}
          className={`flex items-center justify-center w-6 h-6 rounded-lg hover:bg-surface-subtle text-fg-icon hover:text-fg-icon-hover ${PRESS} ${FOCUS_RING}`}
          title="Clear date filter"
          aria-label="Clear date filter"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
