import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from '../../components/ui';

const WIDTH = 288; // w-72

/**
 * Small card anchored under a header button (Music custom-link popover,
 * Milestones add form). A full-screen click-away layer closes it, as do
 * Escape and the X button; focus returns to the anchor on close.
 *
 * estimatedHeight keeps the card inside the viewport near the bottom edge.
 */
export default function AnchoredPopover({ anchorRef, title, onClose, estimatedHeight = 320, children }) {
  const titleId = useId();
  const [pos, setPos] = useState({ left: 100, top: 100 });

  const calcPos = useCallback(() => {
    const r = anchorRef.current?.getBoundingClientRect();
    if (!r) return;
    setPos({
      left: Math.max(8, Math.min(r.right - WIDTH, window.innerWidth - (WIDTH + 8))),
      top: Math.max(8, Math.min(r.bottom + 8, window.innerHeight - estimatedHeight)),
    });
  }, [anchorRef, estimatedHeight]);

  // Position before paint so the card never flashes at the fallback spot.
  useLayoutEffect(() => {
    calcPos();
    window.addEventListener('scroll', calcPos, true);
    window.addEventListener('resize', calcPos);
    return () => {
      window.removeEventListener('scroll', calcPos, true);
      window.removeEventListener('resize', calcPos);
    };
  }, [calcPos]);

  // Escape closes from anywhere inside (inputs, date pickers, buttons).
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onCloseRef.current(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  // Return focus to the button that opened the popover.
  useEffect(() => {
    const anchor = anchorRef.current;
    return () => { anchor?.focus?.(); };
  }, [anchorRef]);

  return createPortal(
    <div className="fixed inset-0 z-popover" onClick={onClose}>
      <div
        role="dialog"
        aria-labelledby={titleId}
        className="absolute bg-surface rounded-2xl shadow-2xl border border-line w-72 overflow-hidden"
        style={pos}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600" aria-hidden="true" />
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 id={titleId} className="text-sm font-semibold text-fg">{title}</h4>
            <IconButton size="sm" label="Close" onClick={onClose}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </IconButton>
          </div>
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
