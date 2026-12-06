import { motion } from 'framer-motion';
import { DURATION, EASE_OUT } from '../ui/motion';

/** Floating ambient toasts and badges around the hero (decorative). */
export default function HeroAmbientBadges() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Streak toast — top left */}
      <motion.div
        initial={{ opacity: 0, x: -24, y: 8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 0.9, duration: DURATION.slow, ease: EASE_OUT }}
        className="absolute top-12 left-6 lg:left-16 xl:left-24 hidden lg:block"
      >
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="flex items-center gap-2 bg-surface border border-line rounded-2xl px-3.5 py-2.5 shadow-lg shadow-black/[0.06]"
        >
          <div className="w-7 h-7 rounded-full bg-streak-flame/15 flex items-center justify-center shrink-0">
            <span className="text-sm leading-none">🔥</span>
          </div>
          <div>
            <p className="text-xs font-bold text-fg leading-tight">14-day streak!</p>
            <p className="text-xs text-fg-subtle leading-tight">Keep it going</p>
          </div>
        </motion.div>
      </motion.div>

      {/* XP toast — top right */}
      <motion.div
        initial={{ opacity: 0, x: 24, y: 8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 1.2, duration: DURATION.slow, ease: EASE_OUT }}
        className="absolute top-10 right-6 lg:right-16 xl:right-24 hidden lg:block"
      >
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
          className="flex items-center gap-2 bg-surface border border-line rounded-2xl px-3.5 py-2.5 shadow-lg shadow-black/[0.06]"
        >
          <div className="w-7 h-7 rounded-full bg-accent-500/15 flex items-center justify-center shrink-0">
            <span className="text-sm leading-none">⚡</span>
          </div>
          <div>
            <p className="text-xs font-bold text-fg leading-tight">+25 XP earned</p>
            <p className="text-xs text-fg-subtle leading-tight">Focus session complete</p>
          </div>
        </motion.div>
      </motion.div>

      {/* Daily challenge badge — mid left */}
      <motion.div
        initial={{ opacity: 0, x: -20, y: 8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 1.5, duration: DURATION.slow, ease: EASE_OUT }}
        className="absolute top-32 left-4 lg:left-12 xl:left-20 hidden lg:block"
      >
        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
          className="flex items-center gap-2 bg-surface border border-line rounded-2xl px-3 py-2 shadow-lg shadow-black/[0.06]"
        >
          <span className="text-sm leading-none">🎯</span>
          <span className="text-xs font-semibold text-fg-label whitespace-nowrap">Daily challenge done!</span>
        </motion.div>
      </motion.div>

      {/* Level up badge — mid right */}
      <motion.div
        initial={{ opacity: 0, x: 20, y: 8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 1.8, duration: DURATION.slow, ease: EASE_OUT }}
        className="absolute top-28 right-4 lg:right-12 xl:right-20 hidden lg:block"
      >
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          className="flex items-center gap-2 bg-surface border border-line rounded-2xl px-3 py-2 shadow-lg shadow-black/[0.06]"
        >
          <span className="text-sm leading-none">🏆</span>
          <span className="text-xs font-semibold text-fg-label whitespace-nowrap">Lv. 12 · Focused</span>
        </motion.div>
      </motion.div>
    </div>
  );
}
