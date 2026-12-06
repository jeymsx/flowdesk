import { useEffect, useId, useRef, type RefObject } from 'react';

// Open dialogs, newest last. Only the top one reacts to Escape / traps Tab, so
// a confirm dialog opened over another dialog closes alone.
const stack: string[] = [];

export const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), ' +
  'textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/**
 * Dialog behaviour for any overlay panel, whatever it looks like:
 * focus moves into `panelRef` on open, Tab is trapped (when `trap`), Escape
 * calls onClose (topmost dialog only), and focus returns to the opener on close.
 * Modal uses it; hand-built overlays (sheets, fullscreen panels) use it too.
 *
 * Give the panel role="dialog", aria-modal="true", tabIndex={-1} and a name.
 */
export interface DialogOptions {
  open?: boolean;
  onClose?: () => void;
  initialFocusRef?: RefObject<HTMLElement | null>;
  trap?: boolean;
}

export function useDialog(
  panelRef: RefObject<HTMLElement | null>,
  { open = true, onClose, initialFocusRef, trap = true }: DialogOptions = {},
): void {
  const id = useId();
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; });

  useEffect(() => {
    if (!open) return undefined;
    stack.push(id);
    const opener = document.activeElement;
    const panel = panelRef.current;

    const target =
      initialFocusRef?.current ||
      panel?.querySelector<HTMLElement>('[autofocus]') ||
      panel?.querySelector<HTMLElement>(FOCUSABLE) ||
      panel;
    target?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== id) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current?.();
        return;
      }
      if (!trap || e.key !== 'Tab' || !panel) return;
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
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
      if (opener instanceof HTMLElement && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
    };
    // panelRef / initialFocusRef are ref objects read once on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, id, trap]);
}
