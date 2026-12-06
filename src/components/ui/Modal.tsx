import { useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useDialog } from '../../hooks/useDialog';
import IconButton from './IconButton';
import CloseIcon from './CloseIcon';

interface ModalProps {
  open?: boolean;
  onClose?: () => void;
  children?: ReactNode;
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  initialFocusRef?: RefObject<HTMLElement | null>;
  closeOnOverlay?: boolean;
  zIndex?: string;
  overlayClassName?: string;
  className?: string;
}

/**
 * Modal shell: portal + scrim + centered panel.
 *
 * Reproduces the app's dominant modal:
 *   overlay: fixed inset-0 z-modal flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm
 *   panel:   bg-surface rounded-2xl shadow-2xl border border-line w-full max-w-md overflow-hidden
 *
 * Behaviour: role="dialog", aria-modal, Escape closes (topmost only), click on
 * the scrim closes (a drag that starts inside the panel does not), focus moves
 * into the panel on open, Tab is trapped, focus returns to the opener on close.
 *
 * Name the dialog with `labelledBy` (id of the visible title, e.g. from
 * <ModalHeader titleId>) or `label` (plain string).
 */
export default function Modal({
  open = true,
  onClose,
  children,
  label,
  labelledBy,
  describedBy,
  initialFocusRef,
  closeOnOverlay = true,
  zIndex = 'z-modal',
  overlayClassName = 'bg-scrim/50 backdrop-blur-sm',
  className = 'max-w-md',
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const downOnOverlay = useRef(false);
  useDialog(panelRef, { open, onClose, initialFocusRef });

  if (!open) return null;

  return createPortal(
    <div
      className={`fixed inset-0 ${zIndex} flex items-center justify-center p-4 ${overlayClassName}`}
      onMouseDown={(e) => { downOnOverlay.current = e.target === e.currentTarget; }}
      onClick={(e) => {
        if (closeOnOverlay && downOnOverlay.current && e.target === e.currentTarget) onClose?.();
        downOnOverlay.current = false;
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={labelledBy ? undefined : label}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}
        className={`relative bg-surface rounded-2xl shadow-2xl border border-line w-full overflow-hidden focus:outline-none ${className}`}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

/**
 * Standard modal header: title + optional description + close button.
 *   title: text-base font-bold text-fg
 *   desc:  text-xs text-fg-subtle mt-0.5
 * Pass `titleId` and give the same id to <Modal labelledBy>.
 */
interface ModalHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  titleId?: string;
  descriptionId?: string;
  onClose?: () => void;
  closeLabel?: string;
  className?: string;
}

export function ModalHeader({ title, description, titleId, descriptionId, onClose, closeLabel = 'Close', className = 'mb-5' }: ModalHeaderProps) {
  return (
    <div className={`flex items-start justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <h2 id={titleId} className="text-base font-bold text-fg">{title}</h2>
        {description && <p id={descriptionId} className="text-xs text-fg-subtle mt-0.5">{description}</p>}
      </div>
      {onClose && (
        <IconButton label={closeLabel} onClick={onClose}>
          <CloseIcon />
        </IconButton>
      )}
    </div>
  );
}
