import { useEffect, useRef } from 'react';

/**
 * Calls `onEscape(event)` when Escape is pressed while `active` is true.
 * The latest handler is kept in a ref, so the listener is registered once per
 * activation instead of on every render.
 *
 * Popovers that sit inside another dialog pass `{ capture: true }` and call
 * `event.stopPropagation()`, so Escape closes only the popover and not the
 * dialog underneath (whose listener runs later, in the bubble phase).
 */
export function useEscapeKey(
  active: boolean,
  onEscape: (event: KeyboardEvent) => void,
  { capture = false }: { capture?: boolean } = {},
): void {
  const handlerRef = useRef(onEscape);
  useEffect(() => { handlerRef.current = onEscape; });

  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') handlerRef.current?.(e); };
    window.addEventListener('keydown', onKey, capture);
    return () => window.removeEventListener('keydown', onKey, capture);
  }, [active, capture]);
}
