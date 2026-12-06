import { useState, useEffect } from 'react';
import { handPoint } from './heroWidgetData';

// ── Analog clock face (identical to real ClockWidget) ───────────────────────

interface MiniAnalogClockProps {
  hours: number;
  minutes: number;
  seconds: number;
}

function MiniAnalogClock({ hours, minutes, seconds }: MiniAnalogClockProps) {
  const hourDeg = (hours % 12) * 30 + minutes * 0.5 + seconds * (0.5 / 60);
  const minDeg = minutes * 6 + seconds * 0.1;
  const secDeg = seconds * 6;
  const hour = handPoint(hourDeg, 52);
  const min = handPoint(minDeg, 68);
  const sec = handPoint(secDeg, 72);
  const secTail = handPoint(secDeg + 180, 18);
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full">
      <circle cx={100} cy={100} r={92} fill="none" stroke="currentColor" strokeWidth={1.5} className="text-surface-subtle" />
      {Array.from({ length: 12 }, (_, i) => {
        const p1 = handPoint(i * 30, 86);
        const p2 = handPoint(i * 30, 76);
        return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" className="text-fg-subtle" />;
      })}
      {Array.from({ length: 60 }, (_, i) => {
        if (i % 5 === 0) return null;
        const p1 = handPoint(i * 6, 86);
        const p2 = handPoint(i * 6, 82);
        return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="currentColor" strokeWidth={1} strokeLinecap="round" className="text-surface-strong" />;
      })}
      <line x1={100} y1={100} x2={hour.x} y2={hour.y} stroke="currentColor" strokeWidth={5} strokeLinecap="round" className="text-clock-hand" />
      <line x1={100} y1={100} x2={min.x} y2={min.y} stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" className="text-clock-hand-minute" />
      <line x1={secTail.x} y1={secTail.y} x2={sec.x} y2={sec.y} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" className="text-accent-fg" />
      <circle cx={100} cy={100} r={5} fill="currentColor" className="text-clock-hand" />
      <circle cx={100} cy={100} r={2.5} fill="currentColor" className="text-accent-fg" />
    </svg>
  );
}

// ── Hero Widget: Clock (exact replica of ClockWidget) ───────────────────────

export default function HeroClockCard() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const offsetMins = -now.getTimezoneOffset();
  const offsetSign = offsetMins >= 0 ? '+' : '-';
  const absH = String(Math.floor(Math.abs(offsetMins) / 60)).padStart(2, '0');
  const absM = String(Math.abs(offsetMins) % 60).padStart(2, '0');
  const utcOffset = `UTC${offsetSign}${absH}:${absM}`;
  // split() always returns at least one element, so pop() is never undefined.
  const tzCity = timezone.split('/').pop()!.replace(/_/g, ' ');

  const digitalTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
  });
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div className="h-full bg-surface rounded-xl border border-line-subtle shadow-sm flex flex-col p-3 gap-2 overflow-hidden select-none">
      {/* Header — same as real ClockWidget */}
      <div className="flex items-center justify-between shrink-0">
        <h3 className="font-semibold text-fg flex items-center gap-2 text-sm">
          <svg className="w-4 h-4 text-accent-fg shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Clock
        </h3>
        <div className="p-1 rounded-lg bg-accent-500/15 text-accent-fg" aria-hidden="true">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
          </svg>
        </div>
      </div>

      {/* Analog face — same as real, with maxWidth/maxHeight constraint */}
      <div className="flex-1 flex items-center justify-center min-h-0" aria-hidden="true">
        <div style={{ width: '100%', height: '100%', maxWidth: '110px', maxHeight: '110px' }}>
          <MiniAnalogClock
            hours={now.getHours()}
            minutes={now.getMinutes()}
            seconds={now.getSeconds()}
          />
        </div>
      </div>

      {/* Digital readout — same as real */}
      <div className="text-center shrink-0 space-y-0.5" aria-hidden="true">
        <p className="text-base font-bold tabular-nums tracking-tight text-fg leading-none">
          {digitalTime}
        </p>
        <p className="text-xs text-fg-muted">{dateStr}</p>
        <p className="text-xs text-fg-subtle truncate">{tzCity} · {utcOffset}</p>
      </div>
    </div>
  );
}
