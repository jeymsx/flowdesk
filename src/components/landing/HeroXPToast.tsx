import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ── Hero XP Toast notification ──────────────────────────────────────────────

export default function HeroXPToast() {
  const [show, setShow] = useState(false);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const s = setTimeout(() => setShow(true), 3200);
    const g = setTimeout(() => setGone(true), 5800);
    return () => { clearTimeout(s); clearTimeout(g); };
  }, []);
  return (
    <AnimatePresence>
      {show && !gone && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.88, x: 12 }}
          animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
          exit={{ opacity: 0, y: -4, scale: 0.9, x: 12 }}
          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          className="absolute bottom-3 right-3 bg-surface border border-line-subtle rounded-xl px-2.5 py-2 shadow-xl shadow-black/[0.08] flex items-center gap-2 pointer-events-none z-sticky"
        >
          <div className="w-6 h-6 rounded-full bg-accent-500/15 flex items-center justify-center shrink-0" aria-hidden="true">
            <span className="text-xs">⚡</span>
          </div>
          <div>
            <p className="text-xs font-bold text-fg leading-tight">+25 XP earned</p>
            <p className="text-xs text-fg-subtle leading-tight">Focus session complete</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
