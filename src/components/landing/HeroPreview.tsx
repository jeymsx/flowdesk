import { motion } from 'framer-motion';
import { BRAND } from '../ui/colors';
import LogoIcon from '../LogoIcon';
import { DURATION, EASE_OUT } from '../ui/motion';
import { CONTAINER } from '../ui/layout';
import { SIDEBAR_ICONS, widgetEnter } from './landingConstants';
import HeroXPToast from './HeroXPToast';
import HeroFocusCard from './HeroFocusCard';
import HeroTasksCard from './HeroTasksCard';
import HeroClockCard from './HeroClockCard';
import HeroStreakCard from './HeroStreakCard';

/** Live dashboard preview: browser frame, mini sidebar and widget grid. */
export default function HeroPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.entrance, delay: 0.32, ease: EASE_OUT }}
      className={`mt-20 ${CONTAINER.content} relative z-raised`}
    >
      {/* Ambient glow */}
      <div className="absolute -inset-x-10 -top-10 bottom-0 pointer-events-none" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-b from-accent-300/25 via-showcase-glow/10 to-transparent dark:from-accent-600/[0.18] dark:via-showcase-glow/5 dark:to-transparent blur-3xl rounded-3xl" />
      </div>

      {/* Browser frame */}
      <div className="relative rounded-2xl border border-line-strong/80 dark:border-line-strong/60 bg-surface shadow-showcase dark:shadow-showcase-dark overflow-hidden">

        {/* Titlebar */}
        <div className="bg-surface-well/90 border-b border-line-subtle px-4 py-2.5 flex items-center gap-3" aria-hidden="true">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: BRAND.macWindow.close }} />
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: BRAND.macWindow.minimize }} />
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: BRAND.macWindow.zoom }} />
          </div>
          <div className="hidden sm:flex flex-1 justify-center">
            <div className="flex items-center bg-surface-raised border border-line-strong rounded-md px-3 py-1 gap-1.5 w-44">
              <svg className="w-2.5 h-2.5 text-fg-icon shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span className="text-xs text-fg-subtle font-mono whitespace-nowrap">go-flowdesk.vercel.app</span>
            </div>
          </div>
        </div>

        {/* App shell: sidebar + widget grid */}
        <div className="flex bg-app/70 dark:bg-app/80">

          {/* Mini sidebar — same structure as real Sidebar */}
          <div className="hidden sm:flex flex-col items-center gap-1 w-11 shrink-0 bg-surface border-r border-line-subtle dark:border-line-subtle/70 py-3 px-1.5" aria-hidden="true">
            <div className="w-6 h-6 bg-accent-500 rounded-md flex items-center justify-center mb-2 shadow-sm shadow-accent-500/30 shrink-0">
              <LogoIcon className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            </div>
            {SIDEBAR_ICONS.map(({ d, active }, i) => (
              <div key={i} className={`w-7 h-7 rounded-lg flex items-center justify-center ${active ? 'bg-accent-500/10' : ''}`}>
                <svg className={`w-3.5 h-3.5 ${active ? 'text-accent-fg' : 'text-fg-faint'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={d} />
                </svg>
              </div>
            ))}
          </div>

          {/* Widget grid */}
          <div className="flex-1 p-2.5 sm:p-3 relative overflow-hidden">
            <HeroXPToast />

            {/* 3-col grid: Focus | Tasks | [Clock + Streak stacked] */}
            <div className="grid grid-cols-1 sm:grid-cols-3 sm:grid-rows-2 gap-2 sm:gap-2.5 sm:h-[460px]">

              {/* Focus Timer — spans 2 rows */}
              <motion.div
                custom={0} initial="hidden" animate="visible" variants={widgetEnter}
                className="h-80 sm:h-auto sm:row-span-2"
              >
                <HeroFocusCard />
              </motion.div>

              {/* Tasks — spans 2 rows */}
              <motion.div
                custom={1} initial="hidden" animate="visible" variants={widgetEnter}
                className="h-64 sm:h-auto sm:row-span-2"
              >
                <HeroTasksCard />
              </motion.div>

              {/* Clock — top-right */}
              <motion.div
                custom={2} initial="hidden" animate="visible" variants={widgetEnter}
                className="hidden sm:block"
              >
                <HeroClockCard />
              </motion.div>

              {/* Streak — bottom-right */}
              <motion.div
                custom={3} initial="hidden" animate="visible" variants={widgetEnter}
                className="hidden sm:block"
              >
                <HeroStreakCard />
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
