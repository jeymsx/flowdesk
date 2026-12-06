import { STREAK_MILESTONE_CLASSES } from '../ui';
import StatCard from './StatCard';
import LevelDistributionChart from './LevelDistributionChart';
import FeedbackBreakdownChart from './FeedbackBreakdownChart';
import FeedbackActivityChart from './FeedbackActivityChart';
import type { MilestoneDays } from './adminUtils';
import type { AdminUserStats, AdminFeedbackStats } from '../../services/admin';

interface OverviewTabProps {
  userStats: AdminUserStats;
  feedbackStats: AdminFeedbackStats;
  levelChartData: { level: string; count: number }[];
}

/** Overview tab: headline stat cards, streak milestones and the three charts. */
export default function OverviewTab({ userStats, feedbackStats, levelChartData }: OverviewTabProps) {
  return (
    <div className="space-y-8">

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          index={0} label="Total users" value={userStats.totalUsers.toLocaleString()}
          sub={`${userStats.usersWithUsername} with usernames`}
          icon={<svg className="w-3.5 h-3.5 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
        />
        <StatCard
          index={1} label="Active users" value={userStats.activeUsers.toLocaleString()}
          sub={`${Math.round((userStats.activeUsers / userStats.totalUsers) * 100) || 0}% engagement`}
          bar={userStats.activeUsers / userStats.totalUsers}
          icon={<svg className="w-3.5 h-3.5 text-accent-fg" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
        />
        <StatCard
          index={2} label="Total XP" value={userStats.totalXP.toLocaleString()}
          sub={`avg ${Number(userStats.avgXP || 0).toLocaleString()} per user`}
          icon={<svg className="w-3.5 h-3.5 text-accent-fg" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>}
        />
        <StatCard
          index={3} label="Feedback" value={feedbackStats.entries.length}
          sub={`${feedbackStats.bugCount} bugs · ${feedbackStats.suggestionCount} ideas`}
          icon={<svg className="w-3.5 h-3.5 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>}
        />
      </div>

      {/* Streak milestones */}
      {userStats.milestones && (
        <div className="bg-surface rounded-2xl border border-line p-5">
          <p className="text-xs font-semibold text-fg-muted mb-4">Streak milestones claimed</p>
          <div className="grid grid-cols-3 gap-4">
            {([
              { days: 7,   label: '7-day streak',   ...STREAK_MILESTONE_CLASSES[7] },
              { days: 30,  label: '30-day streak',  ...STREAK_MILESTONE_CLASSES[30] },
              { days: 100, label: '100-day streak', ...STREAK_MILESTONE_CLASSES[100] },
            ] satisfies { days: MilestoneDays; label: string; color: string; bg: string; border: string }[]).map(({ days, label, color, bg, border }) => (
              <div key={days} className={`flex items-center gap-3 p-3.5 rounded-xl ${bg} border ${border}`}>
                <svg className={`w-4 h-4 shrink-0 ${color}`} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <div>
                  <p className={`text-base font-bold tabular-nums ${color}`}>{(userStats.milestones[days] || 0).toLocaleString()}</p>
                  <p className="text-xs text-fg-subtle">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Level distribution */}
        <LevelDistributionChart data={levelChartData} />

        {/* Feedback breakdown */}
        <FeedbackBreakdownChart bugCount={feedbackStats.bugCount} suggestionCount={feedbackStats.suggestionCount} />
      </div>

      {/* Activity over 7 days */}
      <FeedbackActivityChart data={feedbackStats.dailyCounts} />
    </div>
  );
}
