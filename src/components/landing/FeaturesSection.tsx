import { motion } from 'framer-motion';
import { CONTAINER } from '../ui/layout';
import { FEATURES, fadeUp, staggerContainer } from './landingConstants';
import FeatureCard from './FeatureCard';

export default function FeaturesSection() {
  return (
    <section className="py-24 px-6 border-t border-line-subtle bg-surface-well/30 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" aria-hidden="true" style={{ backgroundImage: 'radial-gradient(circle, rgb(var(--pattern-dot)) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
      <div className={CONTAINER.page}>
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={fadeUp}
          className="mb-16 md:text-center"
        >
          <h2 className="text-3xl font-light text-fg mb-4 tracking-tight">Eight tools. One tab.</h2>
          <p className="text-fg-muted font-light max-w-2xl mx-auto">Each widget does exactly one thing, really well. Together they replace the six apps you had open in the background.</p>
        </motion.div>

        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {FEATURES.map((f) => (
            <FeatureCard key={f.title} f={f} variants={fadeUp} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
