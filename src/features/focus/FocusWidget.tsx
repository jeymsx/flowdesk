import WidgetTitle from '../../components/ui/WidgetTitle';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useIsPresent, useReducedMotion } from 'framer-motion';
import { useFocusStore, BUILTIN_PRESETS, type BuiltinPreset, type FocusFlash } from '../../store/focusStore';
import { IconButton } from '../../components/ui';
import { FOCUS_RING } from '../../components/ui/focus';
import { DURATION, EASE_OUT, EASE_OUT_CSS } from '../../components/ui/motion';
import { useDialog } from '../../hooks/useDialog';

const RING_TRANSITION = { transition: `stroke-dashoffset 0.2s ${EASE_OUT_CSS}` };
const PRESS = 'active:scale-[0.97]';

function formatTime(s: number): string {
  return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
}

function flashText(flash: FocusFlash): string {
  return flash === 'break' ? '✓ Session done — take a break!' : 'Break over — back to focus!';
}

interface IconProps {
  className?: string;
}

const PlayIcon  = ({ className }: IconProps) => <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>;
const PauseIcon = ({ className }: IconProps) => <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zm8 0h4v16h-4z" /></svg>;
const ResetIcon = ({ className }: IconProps) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
);
const SkipIcon = ({ className }: IconProps) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 18l8.5-6L6 6v12zm2-8.14L11.03 12 8 14.14V9.86zM16 6h2v12h-2z" />
  </svg>
);

// ── Fullscreen timer overlay ───────────────────────────────────────────────
interface FullscreenTimerOverlayProps {
  onClose: () => void;
}

function FullscreenTimerOverlay({ onClose }: FullscreenTimerOverlayProps) {
  const timeLeft     = useFocusStore((s) => s.timeLeft);
  const isBreak      = useFocusStore((s) => s.isBreak);
  const running      = useFocusStore((s) => s.running);
  const sessions     = useFocusStore((s) => s.sessions);
  const preset       = useFocusStore((s) => s.preset);
  const customWork   = useFocusStore((s) => s.customWork);
  const customBreak  = useFocusStore((s) => s.customBreak);
  const flash        = useFocusStore((s) => s.flash);
  const togglePlay   = useFocusStore((s) => s.togglePlay);
  const reset        = useFocusStore((s) => s.reset);
  const skip         = useFocusStore((s) => s.skip);
  const reduceMotion = useReducedMotion();

  const dialogRef = useRef<HTMLDivElement>(null);
  const playRef   = useRef<HTMLButtonElement>(null);

  const wt    = preset === 'custom' ? customWork * 60 : BUILTIN_PRESETS[preset].work;
  const bt    = preset === 'custom' ? customBreak * 60 : BUILTIN_PRESETS[preset].break;
  const total = isBreak ? bt : wt;
  const pct   = total > 0 ? (total - timeLeft) / total : 0;
  const r     = 54;
  const circ  = 2 * Math.PI * r;
  const label = isBreak ? 'Break' : (preset === 'custom' ? 'Custom' : BUILTIN_PRESETS[preset].label);

  // Focus moves to Play on open, Tab is trapped, Escape closes, focus returns
  // to the opener. Released as soon as the exit animation starts.
  const isPresent = useIsPresent();
  useDialog(dialogRef, { open: isPresent, onClose, initialFocusRef: playRef });

  // Space toggles play/pause while the overlay is open.
  useEffect(() => {
    if (!isPresent) return undefined;
    const handler = (e: KeyboardEvent) => {
      if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isPresent, togglePlay]);

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Fullscreen focus timer"
      tabIndex={-1}
      className="fixed inset-0 z-focus flex flex-col items-center justify-center select-none overflow-hidden bg-canvas focus:outline-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: DURATION.base, ease: EASE_OUT }}
    >
      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        className={`absolute top-6 right-6 p-2 rounded-xl bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 text-timer-meta hover:text-timer-meta-hover dark:text-timer-meta/40 dark:hover:text-timer-meta-hover/80 transition-[background-color,color,transform] duration-150 ease-out ${PRESS} ${FOCUS_RING}`}
        title="Exit fullscreen (ESC)"
        aria-label="Exit fullscreen"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Mode + sessions */}
      <div className="flex items-center gap-3 mb-10">
        <span className={`text-sm font-bold uppercase tracking-[0.18em] ${isBreak ? 'text-success-fg' : 'text-accent-fg'}`}>
          {label}
        </span>
        {sessions > 0 && (
          <>
            <span className="w-1 h-1 rounded-full bg-timer-dot dark:bg-timer-dot/20" aria-hidden="true" />
            <span className="text-sm text-timer-meta dark:text-timer-meta/30">{sessions} session{sessions !== 1 ? 's' : ''} today</span>
          </>
        )}
      </div>

      {/* Ring */}
      <div className="relative w-56 h-56 sm:w-72 sm:h-72 md:w-80 md:h-80 lg:w-96 lg:h-96">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="5"
            className="text-timer-track dark:text-timer-track/15" />
          <circle
            cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - pct)}
            className={isBreak ? 'text-timer-break' : 'text-accent-fg'}
            style={RING_TRANSITION}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tabular-nums leading-none text-fg tracking-tight">
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {/* Flash message */}
      <span className="sr-only" aria-live="polite">{flash ? flashText(flash) : ''}</span>
      <AnimatePresence>
        {flash && (
          <motion.p
            aria-hidden="true"
            className={`mt-6 text-sm font-semibold ${flash === 'break' ? 'text-success-fg' : 'text-accent-fg'}`}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.base, ease: EASE_OUT }}
          >
            {flashText(flash)}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div className="flex items-center gap-5 mt-10">
        <button
          type="button"
          onClick={reset}
          title="Reset"
          aria-label="Reset timer"
          className={`w-12 h-12 flex items-center justify-center rounded-full bg-surface-chip hover:bg-surface-chip-hover text-fg-chip hover:text-fg transition-[background-color,color,transform] duration-150 ease-out ${PRESS} ${FOCUS_RING}`}
        >
          <ResetIcon className="w-5 h-5" />
        </button>

        <button
          ref={playRef}
          type="button"
          onClick={togglePlay}
          aria-label={running ? 'Pause timer' : 'Start timer'}
          className={`w-20 h-20 flex items-center justify-center rounded-full text-on-accent shadow-2xl transition-[background-color,box-shadow,transform] duration-150 ease-out ${PRESS} ${FOCUS_RING} focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${
            isBreak
              ? 'bg-success hover:bg-timer-break shadow-success/25'
              : 'bg-accent-500 hover:bg-accent-400 shadow-accent-500/25'
          }`}
        >
          {running ? <PauseIcon className="w-8 h-8" /> : <PlayIcon className="w-8 h-8" />}
        </button>

        <button
          type="button"
          onClick={skip}
          title={isBreak ? 'Skip break' : 'Skip to break'}
          aria-label={isBreak ? 'Skip break' : 'Skip to break'}
          className={`w-12 h-12 flex items-center justify-center rounded-full bg-surface-chip hover:bg-surface-chip-hover text-fg-chip hover:text-fg transition-[background-color,color,transform] duration-150 ease-out ${PRESS} ${FOCUS_RING}`}
        >
          <SkipIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Keyboard hints */}
      <div className="absolute bottom-8 flex items-center gap-3 px-4 py-1.5 rounded-full bg-surface-subtle border border-line-strong">
        <span className="flex items-center gap-1.5">
          <kbd className="text-xs font-bold text-fg-label font-mono">Space</kbd>
          <span className="text-xs text-fg-subtle">pause / play</span>
        </span>
        <span className="w-px h-3 bg-line-heavy" aria-hidden="true" />
        <span className="flex items-center gap-1.5">
          <kbd className="text-xs font-bold text-fg-label font-mono">ESC</kbd>
          <span className="text-xs text-fg-subtle">exit fullscreen</span>
        </span>
      </div>
    </motion.div>
  );
}

interface SessionDotsProps {
  sessions: number;
}

function SessionDots({ sessions }: SessionDotsProps) {
  const filled = sessions % 4;
  const cycle  = Math.floor(sessions / 4);
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      <div className="flex gap-1.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-[background-color,transform] duration-200 ease-out ${
              i < filled ? 'bg-accent-500 scale-110' : 'bg-surface-strong'
            }`}
          />
        ))}
      </div>
      {cycle > 0 && (
        <span className="text-xs text-fg-subtle font-medium">×{cycle + 1}</span>
      )}
    </div>
  );
}

// Number field that keeps a local draft so the user can clear it and type a
// new value; the clamped number is committed on blur or Enter.
interface DurationInputProps {
  label: string;
  value: number;
  max: number;
  onCommit: (value: number) => void;
}

function DurationInput({ label, value, max, onCommit }: DurationInputProps) {
  const [draft, setDraft] = useState(String(value));
  const [synced, setSynced] = useState(value);
  if (value !== synced) {
    setSynced(value);
    setDraft(String(value));
  }

  const commit = () => {
    const v = parseInt(draft, 10);
    if (isNaN(v)) { setDraft(String(value)); return; }
    const clamped = Math.max(1, Math.min(max, v));
    setDraft(String(clamped));
    if (clamped !== value) onCommit(clamped);
  };

  return (
    <label className="flex-1">
      <span className="block text-xs text-fg-subtle mb-0.5 font-medium uppercase tracking-wide">{label}</span>
      <input
        type="number" min={1} max={max} value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') commit(); }}
        className="w-full px-2 py-1.5 bg-surface-muted border border-line-strong rounded-lg text-xs text-fg focus:outline-none focus:ring-2 focus:ring-accent-500"
      />
    </label>
  );
}

interface PresetTabProps {
  active: boolean;
  onClick: () => void;
  label: string;
  sub: string;
}

function PresetTab({ active, onClick, label, sub }: PresetTabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex flex-col items-center py-1.5 px-0.5 rounded-lg font-medium transition-[background-color,color,transform] duration-150 ease-out ${PRESS} ${FOCUS_RING} ${
        active
          ? 'bg-accent-500/15 text-accent-fg'
          : 'bg-surface-subtle text-fg-muted hover:bg-surface-strong'
      }`}
    >
      <span className="text-xs font-semibold leading-tight">{label}</span>
      <span className={`text-xs leading-tight mt-0.5 ${active ? 'text-accent-fg' : 'text-fg-subtle'}`}>{sub}</span>
    </button>
  );
}

export default function FocusWidget() {
  // ── Store state ──────────────────────────────────────────────────────────────
  const preset       = useFocusStore((s) => s.preset);
  const customWork   = useFocusStore((s) => s.customWork);
  const customBreak  = useFocusStore((s) => s.customBreak);
  const isBreak      = useFocusStore((s) => s.isBreak);
  const running      = useFocusStore((s) => s.running);
  const sessions     = useFocusStore((s) => s.sessions);
  const timeLeft     = useFocusStore((s) => s.timeLeft);
  const autoContinue = useFocusStore((s) => s.autoContinue);
  const flash        = useFocusStore((s) => s.flash);
  const isPopped     = useFocusStore((s) => s.isPopped);

  const setPreset       = useFocusStore((s) => s.setPreset);
  const setCustomWork   = useFocusStore((s) => s.setCustomWork);
  const setCustomBreak  = useFocusStore((s) => s.setCustomBreak);
  const togglePlay      = useFocusStore((s) => s.togglePlay);
  const reset           = useFocusStore((s) => s.reset);
  const skip            = useFocusStore((s) => s.skip);
  const setAutoContinue = useFocusStore((s) => s.setAutoContinue);
  const setPopped       = useFocusStore((s) => s.setPopped);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const fullscreenBtnRef = useRef<HTMLButtonElement>(null);
  const closeFullscreen = useCallback(() => {
    setIsFullscreen(false);
    fullscreenBtnRef.current?.focus();
  }, []);

  // ── Derived ──────────────────────────────────────────────────────────────────
  const workTime = preset === 'custom' ? customWork * 60 : BUILTIN_PRESETS[preset].work;
  const breakTime = preset === 'custom' ? customBreak * 60 : BUILTIN_PRESETS[preset].break;
  const total = isBreak ? breakTime : workTime;
  const progress = total > 0 ? ((total - timeLeft) / total) * 100 : 0;
  const circumference = 2 * Math.PI * 54;

  // ── Responsive ring — observe outer container ─────────────────────────────
  const containerRef = useRef<HTMLDivElement>(null);
  const [ringSize, setRingSize] = useState(160);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const overhead = preset === 'custom' ? 290 : 230;
      const availH = Math.max(height - overhead, 0);
      const size = Math.min(Math.max(Math.min(width * 0.65, availH), 100), 240);
      setRingSize(size);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [preset]);

  const timeFontSize  = Math.round(Math.max(18, ringSize * 0.21));
  const labelFontSize = Math.round(Math.max(12, ringSize * 0.1));

  return (
    <div ref={containerRef} className="h-full flex flex-col p-4 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        <WidgetTitle>
          <svg className="w-4 h-4 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true" focusable="false">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Focus Timer
        </WidgetTitle>
        <div className="flex items-center gap-1">
          {/* Auto-continue toggle */}
          <button
            type="button"
            onClick={() => setAutoContinue(!autoContinue)}
            title={autoContinue ? 'Auto-continue on' : 'Auto-continue off'}
            aria-pressed={autoContinue}
            className={`p-1 rounded-lg transition-[background-color,color,transform] duration-150 ease-out ${PRESS} ${FOCUS_RING} text-xs font-semibold px-1.5 ${
              autoContinue
                ? 'bg-accent-500/15 text-accent-fg'
                : 'text-fg-subtle hover:bg-surface-subtle'
            }`}
          >
            Auto break
          </button>
          {/* Fullscreen */}
          <IconButton
            ref={fullscreenBtnRef}
            size="sm"
            label="Fullscreen timer"
            onClick={() => setIsFullscreen(true)}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5M20 8V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5M20 16v4m0 0h-4m4 0l-5-5" />
            </svg>
          </IconButton>
          {/* Pop-out */}
          <button
            type="button"
            onClick={() => setPopped(!isPopped)}
            title={isPopped ? 'Close pop-out' : 'Pop-out timer'}
            aria-label="Pop-out timer"
            aria-pressed={isPopped}
            className={`p-1 rounded-lg transition-[background-color,color,transform] duration-150 ease-out ${PRESS} ${FOCUS_RING} ${
              isPopped
                ? 'bg-accent-500/15 text-accent-fg'
                : 'hover:bg-surface-subtle text-fg-icon hover:text-fg-icon-hover'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </button>
        </div>
      </div>

      {/* Preset tabs */}
      <div className="grid grid-cols-4 gap-1 mb-3 shrink-0" role="group" aria-label="Timer preset">
        {/* Object.entries widens keys to string; they are BUILTIN_PRESETS' own keys. */}
        {(Object.entries(BUILTIN_PRESETS) as [BuiltinPreset, (typeof BUILTIN_PRESETS)[BuiltinPreset]][]).map(([key, val]) => (
          <PresetTab key={key} active={preset === key} onClick={() => setPreset(key)} label={val.label} sub={val.sub} />
        ))}
        <PresetTab active={preset === 'custom'} onClick={() => setPreset('custom')} label="Custom" sub="Set own" />
      </div>

      {/* Custom duration inputs */}
      {preset === 'custom' && (
        <div className="flex gap-2 mb-3 shrink-0">
          <DurationInput label="Focus (min)" value={customWork} max={120} onCommit={setCustomWork} />
          <DurationInput label="Break (min)" value={customBreak} max={60} onCommit={setCustomBreak} />
        </div>
      )}

      {/* Timer ring + controls */}
      <div className="flex flex-col items-center py-2 gap-3">
        {/* Ring */}
        <div className="relative shrink-0" style={{ width: ringSize, height: ringSize }}>
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="6"
              className="text-surface-subtle" />
            <circle
              cx="60" cy="60" r="54" fill="none"
              stroke="currentColor" strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress / 100)}
              className={isBreak ? 'text-timer-break' : 'text-accent-fg'}
              style={RING_TRANSITION}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span style={{ fontSize: timeFontSize }} className="font-bold text-fg tabular-nums leading-none">
              {formatTime(timeLeft)}
            </span>
            <span style={{ fontSize: labelFontSize }} className={`mt-1 font-semibold ${isBreak ? 'text-success' : 'text-accent-fg'}`}>
              {isBreak ? 'Break' : (preset === 'custom' ? 'Custom' : BUILTIN_PRESETS[preset].label)}
            </span>
          </div>
        </div>

        {/* Phase flash (announced via the sr-only live region; the overlay announces while open) */}
        <span className="sr-only" aria-live="polite">{flash && !isFullscreen ? flashText(flash) : ''}</span>
        {flash && (
          <p aria-hidden="true" className={`text-xs font-semibold text-center leading-none ${flash === 'break' ? 'text-success' : 'text-accent-fg'}`}>
            {flashText(flash)}
          </p>
        )}

        {/* Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={reset}
            title="Reset"
            aria-label="Reset timer"
            className={`w-9 h-9 flex items-center justify-center rounded-full bg-surface-subtle text-fg-muted hover:bg-surface-strong transition-[background-color,color,transform] duration-150 ease-out ${PRESS} ${FOCUS_RING}`}
          >
            <ResetIcon className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={running ? 'Pause timer' : 'Start timer'}
            className={`w-14 h-14 flex items-center justify-center rounded-full text-on-accent shadow-lg transition-[background-color,box-shadow,transform] duration-150 ease-out ${PRESS} ${FOCUS_RING} focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
              isBreak ? 'bg-success hover:bg-success-hover shadow-success/30' : 'bg-accent-500 hover:bg-accent-600 shadow-accent-500/30'
            }`}
          >
            {running ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
          </button>

          <button
            type="button"
            onClick={skip}
            title={isBreak ? 'Skip break' : 'Skip to break'}
            aria-label={isBreak ? 'Skip break' : 'Skip to break'}
            className={`w-9 h-9 flex items-center justify-center rounded-full bg-surface-subtle text-fg-muted hover:bg-surface-strong transition-[background-color,color,transform] duration-150 ease-out ${PRESS} ${FOCUS_RING}`}
          >
            <SkipIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Session dots */}
        <div className="flex items-center gap-3 shrink-0">
          <SessionDots sessions={sessions} />
          {sessions > 0 && (
            <span className="text-xs text-fg-subtle">
              {sessions} session{sessions !== 1 ? 's' : ''} today
            </span>
          )}
        </div>
      </div>

      {/* Fullscreen overlay portal */}
      {createPortal(
        <AnimatePresence>
          {isFullscreen && (
            <FullscreenTimerOverlay onClose={closeFullscreen} />
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
