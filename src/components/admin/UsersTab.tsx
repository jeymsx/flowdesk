import { computeLevel, getLevelTitle } from '../../store/gamificationStore';
import { RANK_AVATAR_CLASSES } from '../ui';
import { getLevelTier, timeAgo, RANK_LABELS } from './adminUtils';
import type { AdminUserStats } from '../../services/admin';

interface UsersTabProps {
  userStats: AdminUserStats;
}

/** Users tab: top-10 leaderboard table and recently active users. */
export default function UsersTab({ userStats }: UsersTabProps) {
  return (
    <div className="space-y-6">
      {/* Top users leaderboard */}
      <div className="bg-surface rounded-2xl border border-line overflow-hidden">
        <div className="px-6 py-4 border-b border-line-subtle flex items-center gap-2">
          <svg className="w-4 h-4 text-trophy" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
          <p className="text-sm font-semibold text-fg">Leaderboard — Top 10</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-line-subtle">
                <th scope="col" className="text-left py-3 px-6 text-xs font-semibold text-fg-subtle">Rank</th>
                <th scope="col" className="text-left py-3 px-6 text-xs font-semibold text-fg-subtle">User</th>
                <th scope="col" className="text-left py-3 px-6 text-xs font-semibold text-fg-subtle">Title</th>
                <th scope="col" className="text-right py-3 px-6 text-xs font-semibold text-fg-subtle">XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-faint dark:divide-line-faint/50">
              {userStats.topUsers.map((u, i) => (
                <tr key={u.id} className="hover:bg-surface-muted/60 dark:hover:bg-surface-muted/30 transition-colors">
                  <td className="py-3.5 px-6">
                    {i < 3 ? (
                      <>
                        <span className="text-base" aria-hidden="true">{RANK_LABELS[i]}</span>
                        <span className="sr-only">{i + 1}</span>
                      </>
                    ) : (
                      <span className="text-sm font-medium text-fg-subtle tabular-nums">{i + 1}</span>
                    )}
                  </td>
                  <td className="py-3.5 px-6">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div aria-hidden="true" className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        i < 3 ? RANK_AVATAR_CLASSES[i]
                        : 'bg-accent-500/10 text-accent-fg'
                      }`}>
                        {u.username.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-fg truncate max-w-[12rem]" title={u.username}>{u.username}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-6">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getLevelTier(u.level)}`}>
                      Lv {u.level} · {getLevelTitle(u.level)}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <span className="text-sm font-semibold tabular-nums text-fg">{u.xp.toLocaleString()}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent activity */}
      <div className="bg-surface rounded-2xl border border-line overflow-hidden">
        <div className="px-6 py-4 border-b border-line-subtle">
          <p className="text-sm font-semibold text-fg">Recent activity</p>
        </div>
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {userStats.recentUsers.map((u) => {
            // Same curve as the rest of the app (gamificationStore).
            const { level, xpInLevel, xpToNext } = computeLevel(u.xp);
            return (
              <div key={u.id} className="p-4 bg-surface-muted dark:bg-surface-muted/40 rounded-xl border border-line-subtle">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium text-fg truncate min-w-0" title={u.username || undefined}>@{u.username || 'guest'}</p>
                  <span className="text-xs text-fg-subtle shrink-0 ml-2">{timeAgo(u.updated_at)}</span>
                </div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-accent-fg">Lv {level}</span>
                  <span className="text-xs text-fg-subtle tabular-nums">{u.xp.toLocaleString()} XP</span>
                </div>
                <div className="h-1 rounded-full bg-surface-strong overflow-hidden" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-accent-400 to-accent-500"
                    style={{ width: `${Math.min((xpInLevel / xpToNext) * 100, 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
