import { DEFAULT_ITEM_COLOR } from '../../components/ui';
import {
  FOCUS_RING,
  isToday,
  getEventsForDay,
  dayCellLabel,
  type MonthGridCell,
} from './calendarUtils';
import type { CalendarEvent } from '../../types/domain';

// ── Compact widget grid (dots per cell) ───────────────────────────────────────

export interface CalendarGridProps {
  weeks: MonthGridCell[][];
  events: CalendarEvent[];
  onDayClick: (date: Date, el: HTMLElement) => void;
}

export default function CalendarGrid({ weeks, events, onDayClick }: CalendarGridProps) {
  return (
    <div className="flex-1 flex flex-col min-h-0 px-2 pb-2 gap-px">
      {weeks.map((week, wi) => (
        <div key={wi} className="flex-1 grid grid-cols-7 min-h-0">
          {week.map(({ date, current }, i) => {
            const tod = isToday(date);
            const dayEvts = current ? getEventsForDay(date, events) : [];

            return (
              <button
                type="button"
                key={i}
                disabled={!current}
                tabIndex={current ? undefined : -1}
                aria-label={dayCellLabel(date, dayEvts.length)}
                aria-current={tod ? 'date' : undefined}
                onClick={(e) => { e.stopPropagation(); if (current) onDayClick(date, e.currentTarget); }}
                className={`flex flex-col items-center justify-center cursor-pointer rounded-lg transition-colors gap-0.5 ${FOCUS_RING} ${
                  current ? 'hover:bg-surface-muted dark:hover:bg-surface-muted/60' : 'opacity-40 pointer-events-none'
                }`}
              >
                <span className={`text-sm font-medium flex items-center justify-center rounded-full w-8 h-8 ${
                  tod
                    ? 'bg-accent-500 text-on-accent font-bold'
                    : current
                      ? 'text-fg-soft'
                      : 'text-fg-subtle'
                }`}>
                  {date.getDate()}
                </span>

                {/* Colored dots for events */}
                {dayEvts.length > 0 && (
                  <span className="flex gap-[3px] justify-center" aria-hidden="true">
                    {dayEvts.slice(0, 3).map((evt) => (
                      <span
                        key={evt.id}
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: evt.color || DEFAULT_ITEM_COLOR }}
                      />
                    ))}
                    {dayEvts.length > 3 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-line-heavy" />
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
