import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import IconButton from './IconButton';
import CloseIcon from './CloseIcon';

// Open modals, newest last. Only the top one reacts to Escape / traps Tab,
// so a ConfirmModal opened over another modal closes alone.
const stack = [];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), ' +
  'textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/**
 * Modal shell: portal + scrim + centered panel.
 *
 * Reproduces the app's dominant modal:
 *   overlay: fixed inset-0 z-[9995] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm
 *   panel:   bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 w-full max-w-md overflow-hidden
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
  zIndex = 'z-[9995]',
  overlayClassName = 'bg-scrim/50 backdrop-blur-sm',
  className = 'max-w-md',
}) {
  const id = useId();
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const downOnOverlay = useRef(false);
  useEffect(() => { onCloseRef.current = onClose; });

  useEffect(() => {
    if (!open) return undefined;
    stack.push(id);
    const opener = document.activeElement;
    const panel = panelRef.current;

    const target =
      initialFocusRef?.current ||
      panel?.querySelector('[autofocus]') ||
      panel?.querySelector(FOCUSABLE) ||
      panel;
    target?.focus({ preventScroll: true });

    const onKey = (e) => {
      if (stack[stack.length - 1] !== id) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current?.();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const items = [...panel.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (items.length === 0) { e.preventDefault(); panel.focus(); return; }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      const i = stack.lastIndexOf(id);
      if (i !== -1) stack.splice(i, 1);
      if (opener && opener instanceof HTMLElement && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
    };
    // initialFocusRef is a ref object; reading it once on open is intended.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, id]);

  if (!open) return null;

  return createPortal(
    <div
      className={`fixed inset-0 ${zIndex} flex items-center justify-center p-4 ${overlayClassName}`}
      onMouseDown={(e) => { downOnOverlay.current = e.target === e.currentTarget; }}
      onClick={(e) => {
        if (closeOnOverlay && downOnOverlay.current && e.target === e.currentTarget) onCloseRef.current?.();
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
 *   title: text-base font-bold text-gray-900 dark:text-white
 *   desc:  text-xs text-gray-400 dark:text-gray-500 mt-0.5
 * Pass `titleId` and give the same id to <Modal labelledBy>.
 */
export function ModalHeader({ title, description, titleId, descriptionId, onClose, closeLabel = 'Close', className = 'mb-5' }) {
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
