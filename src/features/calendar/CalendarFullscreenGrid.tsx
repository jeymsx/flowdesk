import { isLightColor } from '../../components/HexPickerBtn';
import { DEFAULT_ITEM_COLOR, ON_COLOR } from '../../components/ui';
import {
  FOCUS_RING,
  toDateStr,
  isToday,
  getEventsForDay,
  dayCellLabel,
  type MonthGridCell,
} from './calendarUtils';
import type { CalendarEvent } from '../../types/domain';

export interface CalendarFullscreenGridProps {
  weeks: MonthGridCell[][];
  events: CalendarEvent[];
  selectedDateStr: string;
  onSelectDate: (date: Date) => void;
}

/** Fullscreen month grid: selectable day cells with event chips. */
export default function CalendarFullscreenGrid({ weeks, events, selectedDateStr, onSelectDate }: CalendarFullscreenGridProps) {
  return (
    <div
      className="flex-1 min-h-0 px-4 pb-4"
      style={{ display: 'grid', gridTemplateRows: `repeat(${weeks.length}, 1fr)`, gap: 8 }}
    >
      {weeks.map((week, wi) => (
        <div key={wi} className="grid grid-cols-7 gap-2 min-h-0">
          {week.map(({ date, current }, i) => {
            const tod = isToday(date);
            const sel = toDateStr(date) === selectedDateStr;
            const dayEvts = getEventsForDay(date, events);

            return (
              <button
                type="button"
                key={i}
                disabled={!current}
                tabIndex={current ? undefined : -1}
                aria-label={dayCellLabel(date, dayEvts.length)}
                aria-current={tod ? 'date' : undefined}
                aria-pressed={current ? sel : undefined}
                onClick={() => { if (current) onSelectDate(date); }}
                className={`rounded-xl border p-2 flex flex-col text-left cursor-pointer transition-colors overflow-hidden ${FOCUS_RING} ${
                  !current
                    ? 'opacity-40 pointer-events-none border-line-subtle'
                    : sel
                      ? 'border-accent-500/40 bg-accent-500/5 dark:bg-accent-500/10'
                      : tod
                        ? 'border-accent-500/20 bg-accent-500/[0.03]'
                        : 'border-line-subtle hover:bg-surface-hover-soft'
                }`}
              >
                {/* Day number */}
                <div className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full shrink-0 ${
                  tod ? 'bg-accent-500 text-on-accent' : 'text-fg-secondary'
                }`}>
                  {date.getDate()}
                </div>

                {/* Event chips */}
                <div className="mt-1 flex flex-col gap-0.5 overflow-hidden">
                  {dayEvts.slice(0, 3).map((evt) => (
                    <span
                      key={evt.id}
                      className="w-full text-left text-xs font-semibold px-1.5 py-0.5 rounded-md truncate leading-tight"
                      style={{ backgroundColor: evt.color || DEFAULT_ITEM_COLOR, color: isLightColor(evt.color || DEFAULT_ITEM_COLOR) ? ON_COLOR.dark : ON_COLOR.light }}
                      title={evt.title}
                    >
                      {evt.title}
                    </span>
                  ))}
                  {dayEvts.length > 3 && (
                    <span className="text-xs text-fg-subtle pl-1">+{dayEvts.length - 3} more</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
