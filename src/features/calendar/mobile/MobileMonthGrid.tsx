import { isLightColor } from '../../../components/HexPickerBtn';
import { DEFAULT_ITEM_COLOR, ON_COLOR } from '../../../components/ui';
import {
  FOCUS_RING,
  toDateStr,
  isToday,
  getEventsForDay,
  dayCellLabel,
  type MonthGridCell,
} from '../calendarUtils';
import type { CalendarEvent } from '../../../types/domain';

export interface MobileMonthGridProps {
  weeks: MonthGridCell[][];
  events: CalendarEvent[];
  selectedDate: Date | null;
  onSelectDate: (date: Date) => void;
}

/** Mobile month grid: tappable day cells with up to two event chips. */
export default function MobileMonthGrid({ weeks, events, selectedDate, onSelectDate }: MobileMonthGridProps) {
  return (
    <div
      className="flex-1 min-h-0 px-2 py-2"
      style={{ display: 'grid', gridTemplateRows: `repeat(${weeks.length}, 1fr)`, gap: 4 }}
    >
      {weeks.map((week, wi) => (
        <div key={wi} className="grid grid-cols-7 gap-1 min-h-0">
          {week.map(({ date, current }, i) => {
            const tod = isToday(date);
            const sel = selectedDate && toDateStr(date) === toDateStr(selectedDate);
            const dayEvts = current ? getEventsForDay(date, events) : [];

            return (
              <button
                type="button"
                key={i}
                disabled={!current}
                tabIndex={current ? undefined : -1}
                aria-label={dayCellLabel(date, dayEvts.length)}
                aria-current={tod ? 'date' : undefined}
                onClick={() => { if (current) onSelectDate(date); }}
                className={`flex flex-col p-0.5 rounded-xl transition-colors overflow-hidden min-h-0 ${FOCUS_RING} ${
                  !current
                    ? 'opacity-40 pointer-events-none'
                    : sel
                      ? 'bg-accent-500/10'
                      : 'active:bg-surface-subtle'
                }`}
              >
                {/* Day number */}
                <span className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full shrink-0 mx-auto ${
                  tod
                    ? 'bg-accent-500 text-on-accent font-bold'
                    : sel
                      ? 'text-accent-fg font-bold'
                      : 'text-fg-soft'
                }`}>
                  {date.getDate()}
                </span>
                {/* Event chips */}
                {dayEvts.length > 0 && (
                  <div className="mt-0.5 flex flex-col gap-px w-full overflow-hidden" aria-hidden="true">
                    {dayEvts.slice(0, 2).map((evt) => (
                      <div
                        key={evt.id}
                        className="text-xs font-bold px-1 py-px rounded-sm truncate leading-tight w-full"
                        style={{ backgroundColor: evt.color || DEFAULT_ITEM_COLOR, color: isLightColor(evt.color || DEFAULT_ITEM_COLOR) ? ON_COLOR.dark : ON_COLOR.light }}
                      >
                        {evt.title}
                      </div>
                    ))}
                    {dayEvts.length > 2 && (
                      <span className="text-xs text-fg-subtle pl-0.5 leading-tight">
                        +{dayEvts.length - 2}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
