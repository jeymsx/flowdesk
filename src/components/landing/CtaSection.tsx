import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { DURATION, EASE_OUT } from '../ui/motion';

/** Closing call to action, rendered for signed-out visitors only. */
export default function CtaSection() {
  const navigate = useNavigate();

  return (
    <section className="py-24 px-6 bg-accent-700 relative overflow-hidden">
      {/* Dot grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.12]"
        aria-hidden="true"
        style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }}
      />
      {/* Glow orbs */}
      <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-white/10 blur-3xl rounded-full pointer-events-none" aria-hidden="true" />
      <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] bg-white/[0.08] blur-3xl rounded-full pointer-events-none" aria-hidden="true" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: DURATION.slow, ease: EASE_OUT }}
        className="max-w-2xl mx-auto text-center relative z-raised"
      >
        <h2 className="text-4xl font-light text-white mb-4 tracking-tight">Ready to finally have a system?</h2>
        <p className="text-white font-light mb-10 text-lg">
          Free. No credit card. No onboarding wizard. Just open it and start.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/signup')}
            className="w-full sm:w-auto px-8 py-3.5 bg-white text-accent-700 text-sm font-semibold rounded-xl shadow-xl hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-[box-shadow,transform] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-accent-500"
          >
            Get started — it's free
          </button>
          <button
            type="button"
            onClick={() => navigate('/demo')}
            className="w-full sm:w-auto px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-xl border border-white/20 transition-[background-color,border-color,transform] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-accent-500"
          >
            See it in action first
          </button>
        </div>
        <p className="mt-6 text-xs text-white font-light">Seriously, it takes about 30 seconds to set up.</p>
      </motion.div>
    </section>
  );
}
