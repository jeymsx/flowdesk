import type { CSSProperties, ReactNode, RefObject } from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from '../../components/ui';

interface BookmarkPopoverProps {
  panelRef: RefObject<HTMLDivElement>;
  titleId: string;
  title: string;
  style: CSSProperties;
  onClose: () => void;
  children: ReactNode;
}

/** Portalled add/edit card over a click-away backdrop, with a title row and close button. */
export default function BookmarkPopover({ panelRef, titleId, title, style, onClose, children }: BookmarkPopoverProps) {
  return createPortal(
    <div className="fixed inset-0 z-popover" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="absolute bg-surface rounded-2xl shadow-2xl border border-line w-80 max-h-[calc(100vh-16px)] overflow-y-auto overflow-x-hidden focus:outline-none"
        style={style}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600" />
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 id={titleId} className="text-sm font-semibold text-fg">{title}</h4>
            <IconButton size="sm" label="Close" title={false} onClick={onClose}>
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
