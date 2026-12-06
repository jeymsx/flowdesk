import { STATIONS } from './stations';

interface StationSelectProps {
  /** null = no station picked, -1 = custom link, otherwise an index into STATIONS. */
  stationIdx: number | null;
  isIdle: boolean;
  isCustom: boolean;
  customEmoji: string;
  onStationChange: (i: number) => void;
}

/** Header dropdown of YouTube stations (plus "Select" / "Custom" placeholders). */
export default function StationSelect({ stationIdx, isIdle, isCustom, customEmoji, onStationChange }: StationSelectProps) {
  return (
    <select
      value={isIdle ? '' : (stationIdx as number) /* not idle: a station or -1 */}
      onChange={(e) => onStationChange(Number(e.target.value))}
      aria-label="Station"
      className="text-xs font-medium text-fg-muted bg-transparent border-none rounded cursor-pointer hover:text-fg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
    >
      {isIdle && (
        <option value="" className="bg-surface text-fg">
          Select
        </option>
      )}
      {isCustom && (
        <option value={-1} className="bg-surface text-fg">
          {customEmoji} Custom
        </option>
      )}
      {STATIONS.map((station, idx) => (
        <option key={station.id} value={idx} className="bg-surface text-fg">
          {station.emoji} {station.title}
        </option>
      ))}
    </select>
  );
}
