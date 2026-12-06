import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGamificationStore, type XPToast } from '../../store/gamificationStore';

type ToastProps = XPToast;

function Toast({ id, amount, reason }: ToastProps) {
  const [visible, setVisible] = useState(false);
  const dismiss = useGamificationStore((s) => s.dismissToast);

  useEffect(() => {
    // Slide in
    const t1 = setTimeout(() => setVisible(true), 10);
    // Slide out after 2.2s, then remove
    const t2 = setTimeout(() => setVisible(false), 2200);
    const t3 = setTimeout(() => dismiss(id), 2700);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [id, dismiss]);

  return (
    <div
      className={`flex items-center gap-2 bg-inverse text-on-inverse px-3 py-2 rounded-xl shadow-xl text-sm font-semibold transition-[opacity,transform] duration-200 ease-out ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
      }`}
    >
      <span className="text-reward text-base leading-none" aria-hidden="true">⚡</span>
      <span className="tabular-nums">+{amount} XP</span>
      {reason && (
        <span className="text-xs font-normal opacity-70">{reason}</span>
      )}
    </div>
  );
}

export default function XPToastManager() {
  const toasts = useGamificationStore((s) => s.xpToasts);

  // The container (live region) is always mounted so screen readers pick up
  // the first toast that is inserted into it.
  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 max-md:bottom-[calc(88px+env(safe-area-inset-bottom))] z-dialog flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((t) => (
        <Toast key={t.id} {...t} />
      ))}
    </div>,
    document.body
  );
}
