import type { ReactNode } from 'react';

// The fields of a Recharts tooltip payload entry this component reads. Every
// chart here uses string dataKeys. Recharts injects these props by cloning the
// <ChartTooltip /> element, so they are all optional.
interface ChartTooltipEntry {
  dataKey?: string | number;
  color?: string;
  name?: ReactNode;
  value?: ReactNode;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: readonly ChartTooltipEntry[];
  label?: ReactNode;
}

export default function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface border border-line rounded-xl p-3 shadow-lg text-xs">
      <p className="text-fg-subtle mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} aria-hidden="true" />
          <span className="text-fg font-medium">{p.name}: {p.value}</span>
        </div>
      ))}
    </div>
  );
}
