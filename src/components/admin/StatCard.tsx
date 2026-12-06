import { motion } from 'framer-motion';
import { DURATION, EASE_OUT } from '../ui/motion';
import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: ReactNode;
  sub?: string;
  icon?: ReactNode;
  bar?: number;
  index: number;
}

export default function StatCard({ label, value, sub, icon, bar, index }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.base, ease: EASE_OUT, delay: index * 0.03 }}
      className="bg-surface rounded-2xl border border-line p-5"
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-bold uppercase tracking-wider text-fg-subtle">{label}</p>
        {icon && (
          <div className="w-7 h-7 rounded-lg bg-accent-500/10 flex items-center justify-center shrink-0" aria-hidden="true">
            {icon}
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-fg tabular-nums">{value}</p>
      {sub && <p className="text-xs text-fg-subtle mt-1">{sub}</p>}
      {bar != null && (
        <div className="mt-3 h-1 rounded-full bg-surface-subtle overflow-hidden" aria-hidden="true">
          <motion.div
            className="h-full rounded-full bg-accent-500"
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(bar * 100, 100)}%` }}
            transition={{ duration: DURATION.base, ease: EASE_OUT, delay: index * 0.03 }}
          />
        </div>
      )}
    </motion.div>
  );
}
