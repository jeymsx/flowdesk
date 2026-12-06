import { useEffect, useRef, type RefObject } from 'react';

/**
 * Calls `onOutside` on a document mousedown that lands outside every element
 * in `refs` (an unmounted ref counts as outside), while `active` is true.
 * Used by popovers anchored to a trigger: pass the panel and trigger refs.
 */
export function useClickOutside(
  refs: ReadonlyArray<RefObject<HTMLElement | null>>,
  active: boolean,
  onOutside: () => void,
): void {
  // Latest refs and handler, so the listener is added once per activation.
  const refsRef = useRef(refs);
  const handlerRef = useRef(onOutside);
  useEffect(() => {
    refsRef.current = refs;
    handlerRef.current = onOutside;
  });

  useEffect(() => {
    if (!active) return undefined;
    const handler = (e: MouseEvent) => {
      // Event targets of a document mousedown are DOM nodes.
      const target = e.target as Node | null;
      if (refsRef.current.every((ref) => !ref.current?.contains(target))) handlerRef.current();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [active]);
}
