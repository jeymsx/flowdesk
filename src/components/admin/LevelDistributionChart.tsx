import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { CHART } from '../ui';
import ChartTooltip from './ChartTooltip';

interface LevelDistributionChartProps {
  data: { level: string; count: number }[];
}

/** Bar chart of how many users sit at each level. */
export default function LevelDistributionChart({ data }: LevelDistributionChartProps) {
  return (
    <div className="lg:col-span-2 bg-surface rounded-2xl border border-line p-6">
      <p className="text-xs font-semibold text-fg-muted mb-5">User level distribution</p>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barSize={24} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="currentColor" className="text-line-subtle" vertical={false} />
            <XAxis dataKey="level" tick={{ fontSize: 12, fontWeight: 600, fill: CHART.axis }} axisLine={false} tickLine={false} dy={8} />
            <YAxis tick={{ fontSize: 12, fontWeight: 600, fill: CHART.axis }} axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: CHART.cursor }} />
            <Bar dataKey="count" name="Users" fill={CHART.accent} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
