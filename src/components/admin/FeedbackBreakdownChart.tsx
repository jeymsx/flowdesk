import { Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { CHART } from '../ui';
import ChartTooltip from './ChartTooltip';

interface FeedbackBreakdownChartProps {
  bugCount: number;
  suggestionCount: number;
}

/** Donut of bugs vs ideas, with a small legend underneath. */
export default function FeedbackBreakdownChart({ bugCount, suggestionCount }: FeedbackBreakdownChartProps) {
  return (
    <div className="bg-surface rounded-2xl border border-line p-6 flex flex-col">
      <p className="text-xs font-semibold text-fg-muted mb-5">Feedback breakdown</p>
      <div className="flex-1 flex items-center justify-center">
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={[
                  { name: 'Bugs', value: bugCount },
                  { name: 'Ideas', value: suggestionCount },
                ]}
                cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={6} dataKey="value"
              >
                <Cell fill={CHART.danger} />
                <Cell fill={CHART.accent} />
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="flex justify-center gap-5 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-danger shrink-0" aria-hidden="true" />
          <span className="text-xs text-fg-muted">Bugs</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-accent-500 shrink-0" aria-hidden="true" />
          <span className="text-xs text-fg-muted">Ideas</span>
        </div>
      </div>
    </div>
  );
}
