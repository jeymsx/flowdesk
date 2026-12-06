import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDialog } from '../hooks/useDialog';

// Count of currently-open sheets so that closing one doesn't unlock scroll
// while another sheet is still open.
let openSheetCount = 0;

// `label` names an untitled sheet for assistive tech (titled sheets use the title).
interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  label?: string;
  children?: ReactNode;
  maxHeight?: string;
}

export default function BottomSheet({ open, onClose, title, label = 'Sheet', children, maxHeight = '85vh' }: BottomSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  // Focus-in (the sheet itself, as before), Tab trap, Escape for the topmost
  // dialog only (a ConfirmModal opened over the sheet closes alone), and focus
  // restore to the opener on close.
  useDialog(sheetRef, { open, onClose, initialFocusRef: sheetRef });

  // Prevent body scroll when sheet is open; use a counter so that multiple
  // concurrent sheets don't prematurely re-enable scrolling when one closes.
  useEffect(() => {
    if (!open) return;
    openSheetCount++;
    document.body.style.overflow = 'hidden';
    return () => {
      openSheetCount--;
      if (openSheetCount === 0) document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-sheet flex flex-col justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-scrim/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Sheet */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : label}
        tabIndex={-1}
        className="relative bg-surface rounded-t-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up focus:outline-none"
        style={{ maxHeight }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0" aria-hidden="true">
          <div className="w-10 h-1 rounded-full bg-grabber" />
        </div>
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between px-5 py-3 shrink-0 border-b border-line-subtle">
            <h2 id={titleId} className="text-base font-bold text-fg">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-2 rounded-xl hover:bg-surface-subtle text-fg-icon hover:text-fg-icon-hover transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
        {/* Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
