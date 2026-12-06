import { useState, useEffect } from 'react';
import { FOCUS_RING, FOCUS_RING_OFFSET_CANVAS } from '../ui/focus';
import { HERO_PRESETS, fmtSecs, type HeroPresetKey } from './heroWidgetData';

// ── Hero Widget: Focus Timer (exact replica of FocusWidget) ─────────────────

export default function HeroFocusCard() {
  const [activeKey, setActiveKey] = useState<HeroPresetKey>('25');
  const [running, setRunning] = useState(true);
  const [t, setT] = useState(Math.floor(25 * 60 * 0.58)); // Sprint: ~14:30 remaining

  // Every HeroPresetKey has an entry in HERO_PRESETS, so find() always matches.
  const preset = HERO_PRESETS.find((p) => p.key === activeKey)!;

  const handlePreset = (key: HeroPresetKey) => {
    setActiveKey(key);
    const p = HERO_PRESETS.find((x) => x.key === key)!;
    setT(Math.floor(p.totalSecs * 0.58));
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setT((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  const total = preset.totalSecs;
  const r = 54;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(1, (total - t) / total);

  return (
    <div className="h-full bg-surface rounded-xl border border-line-subtle shadow-sm flex flex-col p-4 select-none overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        <h3 className="font-semibold text-fg flex items-center gap-2 text-sm">
          <svg className="w-4 h-4 text-accent-fg shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Focus Timer
        </h3>
        <span className="px-1.5 py-0.5 text-xs font-semibold rounded-lg bg-accent-500/15 text-accent-fg">Auto break</span>
      </div>

      {/* Mode selector — named presets with ratios */}
      <div className="grid grid-cols-4 gap-1 mb-3 shrink-0">
        {HERO_PRESETS.map(({ key, label, sub }) => (
          <button
            key={key}
            type="button"
            onClick={() => handlePreset(key)}
            aria-pressed={activeKey === key}
            className={`flex flex-col items-center py-1.5 px-0.5 rounded-lg transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING} ${
              activeKey === key
                ? 'bg-accent-500/15 text-accent-fg'
                : 'bg-surface-subtle text-fg-muted'
            }`}
          >
            <span className="text-xs font-semibold leading-tight">{label}</span>
            <span className={`text-xs leading-tight mt-0.5 ${activeKey === key ? 'text-accent-fg' : 'text-fg-subtle'}`}>{sub}</span>
          </button>
        ))}
      </div>

      {/* Ring + controls */}
      <div className="flex-1 flex flex-col items-center justify-center py-1 gap-3 min-h-0">
        <div className="relative shrink-0 w-28 h-28 sm:w-32 sm:h-32">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="6" className="text-surface-subtle" />
            <circle
              cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - pct)}
              className="text-accent-fg"
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg sm:text-xl font-bold tabular-nums leading-none text-fg" aria-hidden="true">{fmtSecs(t)}</span>
            <span className="text-xs font-semibold text-accent-fg mt-0.5">{preset.label}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="w-9 h-9 flex items-center justify-center rounded-full bg-surface-subtle text-fg-muted" aria-hidden="true">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </span>
          <button
            type="button"
            onClick={() => setRunning((v) => !v)}
            aria-label={running ? 'Pause' : 'Start'}
            className={`w-14 h-14 flex items-center justify-center rounded-full text-on-accent shadow-lg bg-accent-500 hover:bg-accent-600 shadow-accent-500/30 transition-[background-color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING_OFFSET_CANVAS}`}
          >
            {running
              ? <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zm8 0h4v16h-4z" /></svg>
              : <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            }
          </button>
          <span className="w-9 h-9 flex items-center justify-center rounded-full bg-surface-subtle text-fg-muted" aria-hidden="true">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 18l8.5-6L6 6v12zm2-8.14L11.03 12 8 14.14V9.86zM16 6h2v12h-2z" />
            </svg>
          </span>
        </div>

        {/* Session dots */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex gap-1.5" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={`w-2 h-2 rounded-full transition-[background-color,transform] duration-200 ease-out ${i < 2 ? 'bg-accent-500 scale-110' : 'bg-surface-strong'}`} />
            ))}
          </div>
          <span className="text-xs text-fg-subtle font-medium">2 sessions today</span>
        </div>
      </div>
    </div>
  );
}
