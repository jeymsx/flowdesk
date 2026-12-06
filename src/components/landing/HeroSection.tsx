import { motion } from 'framer-motion';
import HeroAmbientBadges from './HeroAmbientBadges';
import HeroIntro from './HeroIntro';
import HeroPreview from './HeroPreview';

export interface HeroSectionProps {
  signedIn: boolean;
}

export default function HeroSection({ signedIn }: HeroSectionProps) {
  return (
    <section className="relative flex-1 flex flex-col items-center justify-center pt-20 pb-16 px-6 overflow-hidden">

      {/* Background orbs */}
      <motion.div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-hero-glow/40 dark:bg-hero-glow/10 blur-[120px] rounded-full pointer-events-none will-change-transform"
        animate={{ scale: [1, 1.07, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="absolute top-20 left-1/4 w-[300px] h-[300px] bg-hero-glow-cool/20 dark:bg-hero-glow-cool/10 blur-[80px] rounded-full pointer-events-none" aria-hidden="true" />
      <div className="absolute top-10 right-1/4 w-[250px] h-[250px] bg-hero-glow-fresh/15 dark:bg-hero-glow-fresh/[0.08] blur-[80px] rounded-full pointer-events-none" aria-hidden="true" />

      {/* Floating ambient toasts + badges */}
      <HeroAmbientBadges />

      {/* Text content */}
      <HeroIntro signedIn={signedIn} />

      {/* ── Live dashboard preview ── */}
      <HeroPreview />
    </section>
  );
}
