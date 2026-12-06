import { motion } from 'framer-motion';
import { CONTAINER } from '../ui/layout';
import { PRINCIPLES, fadeUp, staggerContainer } from './landingConstants';

/** Built for how you actually work. */
export default function PrinciplesSection() {
  return (
    <section className="py-24 px-6 border-t border-line-subtle bg-surface-well/30">
      <div className={CONTAINER.page}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
          >
            <h2 className="text-3xl font-light text-fg mb-4 tracking-tight">Built for how you actually work.</h2>
            <p className="text-lg text-fg-muted font-light leading-relaxed">
              Most tools shove you into their system. FlowDesk doesn't. It bends to fit the way you think, not the other way around.
            </p>
          </motion.div>

          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
            className="flex flex-col gap-10"
          >
            {PRINCIPLES.map((p, i) => (
              <motion.div key={i} variants={fadeUp} className="flex gap-5">
                <div className="w-8 h-8 rounded-full border border-line-strong bg-surface flex items-center justify-center text-fg-subtle text-sm font-medium shrink-0">
                  {i + 1}
                </div>
                <div>
                  <h3 className="text-base font-medium text-fg mb-1.5">{p.title}</h3>
                  <p className="text-sm text-fg-muted font-light leading-relaxed">{p.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
