import { motion } from 'framer-motion';
import { CONTAINER } from '../ui/layout';
import { fadeUp, staggerContainer } from './landingConstants';

export default function HowItWorksSection() {
  return (
    <section className="py-24 px-6 border-t border-line-subtle bg-canvas">
      <div className={CONTAINER.narrow}>
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={fadeUp}
          className="mb-14 text-center"
        >
          <h2 className="text-3xl font-light text-fg mb-4 tracking-tight">Up and running in minutes.</h2>
          <p className="text-fg-muted font-light max-w-xl mx-auto">Three steps. No setup wizard. No onboarding email sequence. Just open it and go.</p>
        </motion.div>

        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-3 gap-10"
        >
          {[
            {
              step: '1', title: 'Throw everything in.',
              description: 'Tasks, goals, notes — dump it all in. Assign dates, colors, and tags. FlowDesk keeps it organized so you don\'t have to think about it.',
              icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
            },
            {
              step: '2', title: 'Build your perfect layout.',
              description: 'Drag widgets. Resize them. Move them around until it just clicks. Save multiple layouts and switch between them in one click.',
              icon: 'M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z',
            },
            {
              step: '3', title: 'Show up. Get rewarded.',
              description: 'Run focus sessions. Earn XP. Hit your streak. FlowDesk makes coming back every day feel less like discipline and more like a game you actually want to win.',
              icon: 'M13 10V3L4 14h7v7l9-11h-7z',
            },
          ].map((item) => (
            <motion.div key={item.step} variants={fadeUp} className="flex flex-col items-center text-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-feature-tile dark:bg-feature-tile/20 border border-feature-tile-line dark:border-feature-tile-line/50 flex items-center justify-center text-accent-fg shrink-0" aria-hidden="true">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                </svg>
              </div>
              <div>
                <h3 className="text-base font-medium text-fg mb-2">{item.title}</h3>
                <p className="text-sm text-fg-muted font-light leading-relaxed">{item.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
