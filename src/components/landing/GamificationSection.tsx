import { motion } from 'framer-motion';
import { DURATION, EASE_OUT } from '../ui/motion';
import { CONTAINER } from '../ui/layout';
import { GAMIFICATION_FEATURES, fadeUp, staggerContainer } from './landingConstants';

export default function GamificationSection() {
  return (
    <section className="py-24 px-6 border-t border-line-subtle">
      <div className={CONTAINER.page}>
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={fadeUp}
          className="mb-12 md:text-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-line-strong text-fg-muted text-xs font-medium uppercase tracking-widest mb-6 bg-surface shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-reward" aria-hidden="true" />
            The fun part <span aria-hidden="true">🎯</span>
          </div>
          <h2 className="text-3xl font-light text-fg mb-4 tracking-tight">Productive feels good here.</h2>
          <p className="text-fg-muted font-light max-w-2xl mx-auto">FlowDesk rewards you for showing up. Earn XP for every task, every session, every streak you protect. It adds up faster than you'd think.</p>
        </motion.div>

        {/* XP progress visual — same style as real sidebar progress section */}
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
          className="max-w-2xl mx-auto mb-14"
        >
          <div className="bg-surface rounded-2xl border border-line-subtle shadow-sm p-5">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-accent-500/10 flex items-center justify-center shrink-0" aria-hidden="true">
                <span className="text-xl leading-none">⚡</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-fg">Lv. 12 · Focused</span>
                  <span className="text-xs text-fg-subtle tabular-nums">1,240 / 1,500 XP</span>
                </div>
                <div className="h-2 bg-surface-subtle rounded-full overflow-hidden" aria-hidden="true">
                  {/* Gradient on an inner 82.7%-wide bar so scaling the wrapper keeps the same gradient as before */}
                  <motion.div
                    className="h-full w-full origin-left"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: DURATION.entrance, ease: EASE_OUT, delay: 0.2 }}
                  >
                    <div className="h-full w-[82.7%] bg-gradient-to-r from-accent-400 to-accent-500 rounded-full" />
                  </motion.div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 flex-wrap">
              {[
                { xp: '+10 XP', note: 'Task done', delay: 0.4 },
                { xp: '+25 XP', note: 'Focus session', delay: 0.55 },
                { xp: '+50 XP', note: 'Daily challenge', delay: 0.7 },
                { xp: '+100 XP', note: '7-day streak', delay: 0.85 },
              ].map(({ xp, note, delay }) => (
                <motion.div
                  key={xp}
                  initial={{ opacity: 0, y: 4, scale: 0.85 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay, duration: DURATION.slow, ease: EASE_OUT }}
                  className="flex items-center gap-1.5 bg-surface-muted dark:bg-surface-muted/60 rounded-lg px-2.5 py-1.5"
                >
                  <span className="text-xs font-bold text-accent-fg">{xp}</span>
                  <span className="text-xs text-fg-subtle">{note}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {GAMIFICATION_FEATURES.map((f) => (
            <motion.div
              key={f.title}
              variants={fadeUp}
              className="bg-surface rounded-xl p-6 border border-line-subtle shadow-sm hover:border-reward-line hover:shadow-md hover:-translate-y-0.5 transition-[border-color,box-shadow,transform] duration-200 ease-out flex flex-col gap-4"
            >
              <span className="text-2xl leading-none" aria-hidden="true">{f.icon}</span>
              <div>
                <h3 className="text-base font-medium text-fg mb-2">{f.title}</h3>
                <p className="text-sm text-fg-muted font-light leading-relaxed">{f.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
