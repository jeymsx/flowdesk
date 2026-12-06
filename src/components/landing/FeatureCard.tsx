import { useRef, type MouseEvent } from 'react';
import { motion, type Variants } from 'framer-motion';
import type { Feature } from './landingConstants';

// ── Feature card with cursor glow ───────────────────────────────────────────

interface FeatureCardProps {
  f: Feature;
  variants: Variants;
}

export default function FeatureCard({ f, variants }: FeatureCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  // Writes the pointer position to CSS variables instead of React state, so
  // moving the mouse never re-renders the card.
  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--y', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={cardRef}
      variants={variants}
      onMouseMove={handleMouseMove}
      className="relative bg-surface rounded-xl p-6 border border-line-subtle shadow-sm hover:border-feature-line-hover hover:shadow-md hover:-translate-y-0.5 transition-[border-color,box-shadow,transform] duration-200 ease-out group flex flex-col gap-4 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 ease-out"
        style={{
          background: 'radial-gradient(220px circle at var(--x, 0px) var(--y, 0px), rgb(var(--accent-500) / 0.10), transparent 70%)',
        }}
      />
      <div className="w-8 h-8 rounded text-fg-subtle group-hover:text-accent-fg transition-colors flex items-center justify-center shrink-0" aria-hidden="true">
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d={f.icon} />
        </svg>
      </div>
      <div>
        <h3 className="text-base font-medium text-fg mb-2">{f.title}</h3>
        <p className="text-sm text-fg-muted font-light leading-relaxed">{f.description}</p>
      </div>
    </motion.div>
  );
}
