import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { DURATION, EASE_OUT } from '../ui/motion';
import { CONTAINER } from '../ui/layout';
import { fadeUp, staggerContainer } from './landingConstants';
import { FOCUS_RING_OFFSET_CANVAS } from '../ui/focus';

export interface HeroIntroProps {
  signedIn: boolean;
}

/** Hero text content: eyebrow, headline, bullets and primary CTAs. */
export default function HeroIntro({ signedIn }: HeroIntroProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      className={`${CONTAINER.prose} text-center relative z-raised`}
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
    >
      <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-line-strong text-fg-muted text-xs font-medium uppercase tracking-widest mb-8 bg-surface shadow-sm">
        <motion.span
          aria-hidden="true"
          className="w-1.5 h-1.5 rounded-full bg-accent-500"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        Your productivity HQ
      </motion.div>

      <motion.h1 variants={fadeUp} className="text-5xl sm:text-6xl md:text-7xl font-light text-fg leading-[1.15] tracking-tight mb-6 text-balance">
        Stop juggling tabs.{' '}
        <motion.span
          className="text-accent-600 dark:text-accent-400 font-medium"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.85, duration: DURATION.slow, ease: EASE_OUT }}
        >
          Start getting things done.
        </motion.span>
      </motion.h1>

      <motion.p variants={fadeUp} className="text-lg text-fg-muted font-light leading-relaxed mb-8 max-w-2xl mx-auto text-balance">
        Tasks, calendar, notes, focus timer, bookmarks — all in one dashboard. Drag, resize, and build the exact workspace your brain needs.
      </motion.p>

      <motion.div variants={fadeUp} className="flex flex-col items-center gap-2 mb-10">
        {[
          'Drag-and-drop layout built for how you think',
          'Every tool in one tab — no more context-switching',
          'XP, streaks, and challenges that actually motivate',
        ].map((item) => (
          <div key={item} className="flex items-center gap-2 text-sm text-fg-muted font-light">
            <svg className="w-4 h-4 text-accent-fg shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            {item}
          </div>
        ))}
      </motion.div>

      <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
        {signedIn ? (
          <button
            type="button"
            onClick={() => navigate('/app')}
            className={`w-full sm:w-auto px-8 py-3 bg-gradient-to-b from-accent-400 to-accent-500 hover:from-accent-500 hover:to-accent-600 text-on-accent text-sm font-medium rounded-lg shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-[background-color,box-shadow,transform] duration-150 ease-out ${FOCUS_RING_OFFSET_CANVAS}`}
          >
            Go to your dashboard &rarr;
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className={`w-full sm:w-auto px-8 py-3 bg-gradient-to-b from-accent-400 to-accent-500 hover:from-accent-500 hover:to-accent-600 text-on-accent text-sm font-medium rounded-lg shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-[background-color,box-shadow,transform] duration-150 ease-out ${FOCUS_RING_OFFSET_CANVAS}`}
            >
              Get started — it's free
            </button>
            <button
              type="button"
              onClick={() => navigate('/demo')}
              className={`w-full sm:w-auto px-8 py-3 bg-surface border border-line-strong hover:border-line-heavy hover:bg-surface-muted text-fg-control text-sm font-medium rounded-lg transition-[background-color,border-color,transform] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] ${FOCUS_RING_OFFSET_CANVAS}`}
            >
              See it in action
            </button>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
