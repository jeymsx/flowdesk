import { XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from 'recharts';
import { CHART } from '../ui';
import ChartTooltip from './ChartTooltip';
import type { AdminFeedbackStats } from '../../services/admin';

interface FeedbackActivityChartProps {
  data: AdminFeedbackStats['dailyCounts'];
}

/** Area chart of feedback submitted per day over the last week. */
export default function FeedbackActivityChart({ data }: FeedbackActivityChartProps) {
  return (
    <div className="bg-surface rounded-2xl border border-line p-6">
      <p className="text-xs font-semibold text-fg-muted mb-5">Feedback activity (7 days)</p>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="feedGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART.accent} stopOpacity={0.15} />
                <stop offset="95%" stopColor={CHART.accent} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4 4" stroke="currentColor" className="text-line-subtle" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fontWeight: 600, fill: CHART.axis }} axisLine={false} tickLine={false} dy={8} />
            <YAxis tick={{ fontSize: 12, fontWeight: 600, fill: CHART.axis }} axisLine={false} tickLine={false} width={24} />
            <Tooltip content={<ChartTooltip />} />
            <Area type="monotone" dataKey="count" name="Activity" stroke={CHART.accent} strokeWidth={2} fill="url(#feedGrad)" dot={{ fill: CHART.accent, r: 4, strokeWidth: 0 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
