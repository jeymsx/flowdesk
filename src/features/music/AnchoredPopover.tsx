import { useCallback, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from '../../components/ui';
import { useDialog } from '../../hooks/useDialog';

const WIDTH = 288; // w-72

interface AnchoredPopoverProps {
  anchorRef: RefObject<HTMLElement | null>;
  title: ReactNode;
  onClose: () => void;
  estimatedHeight?: number;
  initialFocusRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
}

/**
 * Small card anchored under a header button (Music custom-link popover,
 * Milestones add form). A full-screen click-away layer closes it, as do
 * Escape and the X button; focus returns to the anchor on close.
 *
 * estimatedHeight keeps the card inside the viewport near the bottom edge.
 * initialFocusRef picks the control focused on open (use it instead of
 * autoFocus, which would make the input, not the anchor, the restore target).
 */
export default function AnchoredPopover({ anchorRef, title, onClose, estimatedHeight = 320, initialFocusRef, children }: AnchoredPopoverProps) {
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

  // Focus moves in on open (to initialFocusRef, else the first control),
  // Escape closes from anywhere inside, focus returns to the anchor on close.
  // No Tab trap: it's a small anchored card.
  const panelRef = useRef<HTMLDivElement>(null);
  useDialog(panelRef, { onClose, initialFocusRef, trap: false });

  return createPortal(
    <div className="fixed inset-0 z-popover" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="absolute bg-surface rounded-2xl shadow-2xl border border-line w-72 overflow-hidden focus:outline-none"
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
