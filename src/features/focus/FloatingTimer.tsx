import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { useFocusStore, BUILTIN_PRESETS } from '../../store/focusStore';
import { useUIStore } from '../../store/uiStore';
import { FOCUS_RING } from '../../components/ui/focus';
import { LAYERS } from '../../components/ui/layers';
import { EASE_OUT_CSS } from '../../components/ui/motion';

const RING_TRANSITION = { transition: `stroke-dashoffset 0.2s ${EASE_OUT_CSS}` };
const MINI_W = 224;
const MINI_H = 210;

interface Point {
  x: number;
  y: number;
}

function formatTime(s: number): string {
  return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
}

// ── Shared mini timer UI (renders in both PiP window and draggable overlay) ────
interface MiniTimerProps {
  onClose: () => void;
}

function MiniTimerContent({ onClose }: MiniTimerProps) {
  const timeLeft      = useFocusStore((s) => s.timeLeft);
  const isBreak       = useFocusStore((s) => s.isBreak);
  const running       = useFocusStore((s) => s.running);
  const sessions      = useFocusStore((s) => s.sessions);
  const flash         = useFocusStore((s) => s.flash);
  const preset        = useFocusStore((s) => s.preset);
  const customWork    = useFocusStore((s) => s.customWork);
  const customBreak   = useFocusStore((s) => s.customBreak);
  const togglePlay    = useFocusStore((s) => s.togglePlay);
  const reset         = useFocusStore((s) => s.reset);

  const wt = preset === 'custom' ? customWork * 60 : BUILTIN_PRESETS[preset].work;
  const bt = preset === 'custom' ? customBreak * 60 : BUILTIN_PRESETS[preset].break;
  const total = isBreak ? bt : wt;
  const progress = total > 0 ? ((total - timeLeft) / total) * 100 : 0;
  const circumference = 2 * Math.PI * 30;
  const flashText = flash === 'break' ? '✓ Break time!' : 'Back to focus!';

  return (
    <div className="w-full h-full bg-surface text-fg flex flex-col p-3 gap-2 select-none">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <span className={`text-xs font-semibold uppercase tracking-wider ${isBreak ? 'text-success' : 'text-accent-fg'}`}>
          {isBreak ? 'Break' : 'Focus'}
        </span>
        <button
          type="button"
          onClick={onClose}
          title="Close"
          aria-label="Close pop-out timer"
          className={`p-0.5 rounded hover:bg-surface-subtle text-fg-icon hover:text-fg-icon-hover-soft transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING}`}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Progress ring */}
      <div className="flex-1 flex items-center justify-center">
        <div className="relative w-24 h-24">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="40" r="30" fill="none" stroke="currentColor" strokeWidth="4"
              className="text-surface-subtle" />
            <circle cx="40" cy="40" r="30" fill="none" stroke="currentColor" strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress / 100)}
              className={isBreak ? 'text-timer-break' : 'text-accent-fg'}
              style={RING_TRANSITION}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
            <span className="text-lg font-bold tabular-nums leading-none">{formatTime(timeLeft)}</span>
            {sessions > 0 && (
              <span className="text-xs text-fg-subtle">{sessions}× today</span>
            )}
          </div>
        </div>
      </div>

      {/* Flash message */}
      <span className="sr-only" aria-live="polite">{flash ? flashText : ''}</span>
      {flash && (
        <p aria-hidden="true" className={`text-xs font-semibold text-center leading-none shrink-0 ${flash === 'break' ? 'text-success' : 'text-accent-fg'}`}>
          {flashText}
        </p>
      )}

      {/* Controls */}
      <div className="flex items-center justify-center gap-2 shrink-0">
        <button
          type="button"
          onClick={reset}
          title="Reset"
          aria-label="Reset timer"
          className={`w-8 h-8 flex items-center justify-center rounded-full bg-surface-subtle text-fg-muted hover:bg-surface-strong transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING}`}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>

        <button
          type="button"
          onClick={togglePlay}
          aria-label={running ? 'Pause timer' : 'Start timer'}
          className={`w-12 h-12 flex items-center justify-center rounded-full text-on-accent shadow-lg transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING} focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
            isBreak
              ? 'bg-success hover:bg-success-hover shadow-success/25'
              : 'bg-accent-500 hover:bg-accent-600 shadow-accent-500/25'
          }`}
        >
          {running
            ? <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zm8 0h4v16h-4z" /></svg>
            : <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
          }
        </button>

        {/* Spacer to balance the reset button */}
        <div className="w-8 h-8" aria-hidden="true" />
      </div>
    </div>
  );
}

function clampPos(x: number, y: number): Point {
  return {
    x: Math.max(0, Math.min(window.innerWidth - MINI_W, x)),
    y: Math.max(0, Math.min(window.innerHeight - MINI_H, y)),
  };
}

// ── Draggable overlay (mobile / Safari / Firefox fallback) ────────────────────
function DraggableMiniTimer({ onClose }: MiniTimerProps) {
  const [pos, setPos] = useState(() => clampPos(window.innerWidth - 240, 80));
  const posRef = useRef(pos);
  const elRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ sx: number; sy: number } | null>(null);

  useEffect(() => {
    // While dragging, write the transform straight to the element and only
    // commit to React state when the drag ends.
    const onMove = (ev: MouseEvent | TouchEvent) => {
      if (!dragRef.current) return;
      // Mouse events have no `touches` (undefined), touch events always do.
      const touches = (ev as { touches?: TouchList }).touches;
      if (touches && ev.cancelable) ev.preventDefault(); // don't scroll the page under the finger
      const { clientX, clientY } = touches ? touches[0] : (ev as MouseEvent);
      const next = clampPos(clientX - dragRef.current.sx, clientY - dragRef.current.sy);
      posRef.current = next;
      if (elRef.current) elRef.current.style.transform = `translate3d(${next.x}px, ${next.y}px, 0)`;
    };
    const onUp = () => {
      if (!dragRef.current) return;
      dragRef.current = null;
      setPos(posRef.current);
    };
    // Keep the timer on screen after a resize / rotation.
    const onResize = () => {
      const next = clampPos(posRef.current.x, posRef.current.y);
      posRef.current = next;
      setPos(next);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const startDrag = (clientX: number, clientY: number) => {
    dragRef.current = { sx: clientX - posRef.current.x, sy: clientY - posRef.current.y };
  };

  return (
    <div
      ref={elRef}
      style={{
        position: 'fixed', left: 0, top: 0, zIndex: LAYERS.dialog, width: MINI_W, height: MINI_H,
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
      className="rounded-2xl shadow-2xl border border-line-strong overflow-hidden cursor-grab active:cursor-grabbing touch-none"
      onMouseDown={(e) => { if (!(e.target as Element).closest('button')) { e.preventDefault(); startDrag(e.clientX, e.clientY); } }}
      onTouchStart={(e) => { if (!(e.target as Element).closest('button')) startDrag(e.touches[0].clientX, e.touches[0].clientY); }}
    >
      <MiniTimerContent onClose={onClose} />
    </div>
  );
}

// ── PiP helpers ───────────────────────────────────────────────────────────────
const PIP_W = 240;
const PIP_H = 220;

function copyStyles(targetWin: Window): void {
  [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].forEach((link) => {
    const el = targetWin.document.createElement('link');
    el.rel = 'stylesheet';
    el.href = link.href;
    targetWin.document.head.appendChild(el);
  });
  [...document.querySelectorAll('style')].forEach((style) => {
    const el = targetWin.document.createElement('style');
    el.textContent = style.textContent;
    targetWin.document.head.appendChild(el);
  });
}

// The body uses the bg-surface token, so toggling the class is enough.
function applyDark(targetWin: Window, isDark: boolean): void {
  targetWin.document.documentElement.classList.toggle('dark', isDark);
}

// ── Root component — always mounted in AppLayout ──────────────────────────────
export default function FloatingTimer() {
  const isPopped   = useFocusStore((s) => s.isPopped);
  const setPopped  = useFocusStore((s) => s.setPopped);
  const darkMode   = useUIStore((s) => s.darkMode);

  // Set when Document PiP is denied at runtime (e.g. no user activation);
  // the draggable overlay is used instead.
  const [pipFailed, setPipFailed] = useState(false);

  const supportsPiP = typeof window !== 'undefined' && 'documentPictureInPicture' in window;
  const isMobile    = typeof window !== 'undefined' && window.innerWidth < 768;
  const usePiP      = supportsPiP && !isMobile && !pipFailed;

  const pipWinRef  = useRef<Window | null>(null);
  const pipRootRef = useRef<Root | null>(null);

  const closePiP = useCallback(() => {
    if (pipRootRef.current) { pipRootRef.current.unmount(); pipRootRef.current = null; }
    if (pipWinRef.current && !pipWinRef.current.closed) { pipWinRef.current.close(); }
    pipWinRef.current = null;
  }, []);

  // Sync dark mode class into the PiP window whenever it changes
  useEffect(() => {
    if (pipWinRef.current && !pipWinRef.current.closed) {
      applyDark(pipWinRef.current, darkMode);
    }
  }, [darkMode]);

  // Open / close PiP
  useEffect(() => {
    if (!isPopped) {
      closePiP();
      setPipFailed(false);
      return;
    }
    if (!usePiP) return; // draggable overlay handled below

    let cancelled = false;
    let openedWin: Window | null = null;
    let onPageHide: (() => void) | null = null;

    (async () => {
      try {
        const pipWin = await window.documentPictureInPicture.requestWindow({
          width: PIP_W,
          height: PIP_H,
        });
        if (cancelled) { pipWin.close(); return; }

        pipWinRef.current = pipWin;
        openedWin = pipWin;
        copyStyles(pipWin);
        applyDark(pipWin, useUIStore.getState().darkMode);
        pipWin.document.body.style.cssText = 'margin:0;padding:0;overflow:hidden;';
        pipWin.document.body.className = 'bg-surface';

        const container = pipWin.document.createElement('div');
        container.style.cssText = `width:${PIP_W}px;height:${PIP_H}px;`;
        pipWin.document.body.appendChild(container);

        const root = createRoot(container);
        pipRootRef.current = root;

        root.render(
          <MiniTimerContent
            onClose={() => { closePiP(); setPopped(false); }}
          />
        );

        // User closed the PiP window via the OS chrome
        onPageHide = () => {
          if (pipRootRef.current) { pipRootRef.current.unmount(); pipRootRef.current = null; }
          pipWinRef.current = null;
          setPopped(false);
        };
        pipWin.addEventListener('pagehide', onPageHide);
      } catch {
        // Denied or unsupported at runtime: fall back to the draggable overlay
        if (!cancelled) setPipFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      // Remove the pagehide listener before closing the window here, so an
      // effect re-run (e.g. switching to the draggable overlay) doesn't un-pop.
      if (openedWin && onPageHide) openedWin.removeEventListener('pagehide', onPageHide);
      if (pipWinRef.current && !pipWinRef.current.closed) {
        closePiP();
      }
    };
  }, [isPopped, usePiP, closePiP, setPopped]);

  // Cleanup on unmount
  useEffect(() => closePiP, [closePiP]);

  // Draggable fallback for mobile / Safari / Firefox (or if PiP was denied at runtime)
  if (!isPopped || usePiP) return null;

  return createPortal(
    <DraggableMiniTimer onClose={() => setPopped(false)} />,
    document.body
  );
}
