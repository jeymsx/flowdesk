import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LogoIcon from './LogoIcon';
import { DURATION } from './ui/motion';

const PHRASES = [
  'Brewing productivity… ☕',
  'Charging up your XP… ⚡',
  'Waking up the widgets… 🧩',
  'Getting your workspace ready… 🚀',
  'Warming up the focus ring… 🎯',
  'Almost there… ✨',
];

// Fast chunk loads finish before this, so they never flash the full-screen loader.
const REVEAL_DELAY_MS = 300;

export default function LoadingScreen() {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const reveal = setTimeout(() => setVisible(true), REVEAL_DELAY_MS);
    const id = setInterval(() => setPhraseIdx((i) => (i + 1) % PHRASES.length), 1400);
    return () => {
      clearTimeout(reveal);
      clearInterval(id);
    };
  }, []);

  // Arc spinner constants
  const r = 44;
  const circ = 2 * Math.PI * r;

  return (
    <div
      role="status"
      className={`fixed inset-0 bg-canvas flex flex-col items-center justify-center z-modal gap-8 transition-opacity duration-200 ease-out ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <span className="sr-only">Loading</span>

      {/* Ambient glow */}
      <motion.div
        aria-hidden="true"
        className="absolute w-[480px] h-[480px] rounded-full bg-accent-500/[0.12] dark:bg-accent-500/10 blur-[100px] pointer-events-none will-change-transform"
        animate={{ scale: [1, 1.14, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Logo + spinning ring */}
      <div className="relative w-28 h-28 flex items-center justify-center" aria-hidden="true">
        {/* Track ring */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={r} fill="none" stroke="currentColor" strokeWidth={3.5}
            className="text-surface-subtle" />
        </svg>

        {/* Spinning arc: CSS spin so it keeps turning (slower) under reduced motion, like Spinner */}
        <svg
          className="absolute inset-0 w-full h-full animate-spin [animation-duration:1.1s]"
          viewBox="0 0 100 100"
        >
          <circle
            cx={50} cy={50} r={r}
            fill="none" stroke="currentColor" strokeWidth={3.5}
            strokeLinecap="round"
            strokeDasharray={`${circ * 0.28} ${circ * 0.72}`}
            className="text-accent-fg"
          />
        </svg>

        {/* Logo icon */}
        <motion.div
          className="w-12 h-12 bg-accent-500 rounded-2xl flex items-center justify-center shadow-lg shadow-accent-500/30 z-raised"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <LogoIcon className="w-7 h-7 text-white" strokeWidth={2.5} />
        </motion.div>
      </div>

      {/* Cycling phrase (decorative; the status above announces "Loading" once) */}
      <div className="h-7 flex items-center justify-center" aria-hidden="true">
        <AnimatePresence mode="wait">
          <motion.p
            key={phraseIdx}
            className="text-sm text-fg-subtle font-medium tracking-wide"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: DURATION.base, ease: 'easeOut' }}
          >
            {PHRASES[phraseIdx]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
