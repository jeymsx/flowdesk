import { useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { checkIsAdmin, getAdminUserStats, getAdminFeedbackStats, type AdminUserStats, type AdminFeedbackStats } from '../services/admin';
import { deleteFeedback } from '../services/feedback';
import { getLevelTitle, computeLevel } from '../store/gamificationStore';
import { Spinner, ErrorState, CHART, LEVEL_TIER_CLASSES, STREAK_MILESTONE_CLASSES, RANK_AVATAR_CLASSES } from './ui';
import { DURATION, EASE_OUT } from './ui/motion';
import { CONTAINER, GUTTER } from './ui/layout';
import { FOCUS_RING } from './ui/focus';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid,
} from 'recharts';
import type { FeedbackType } from '../types/domain';

type AdminTab = 'overview' | 'users' | 'feedback';
type FeedbackFilter = 'all' | FeedbackType;
type MilestoneDays = keyof AdminUserStats['milestones'];

const FOCUS = FOCUS_RING;

// Tier color for level badge
function getLevelTier(level: number): string {
  if (level <= 2) return LEVEL_TIER_CLASSES[0];
  if (level <= 4) return LEVEL_TIER_CLASSES[1];
  if (level <= 6) return LEVEL_TIER_CLASSES[2];
  return LEVEL_TIER_CLASSES[3];
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

interface StatCardProps {
  label: string;
  value: ReactNode;
  sub?: string;
  icon?: ReactNode;
  bar?: number;
  index: number;
}

function StatCard({ label, value, sub, icon, bar, index }: StatCardProps) {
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

// The fields of a Recharts tooltip payload entry this component reads. Every
// chart here uses string dataKeys. Recharts injects these props by cloning the
// <CustomTooltip /> element, so they are all optional.
interface CustomTooltipEntry {
  dataKey?: string | number;
  color?: string;
  name?: ReactNode;
  value?: ReactNode;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: readonly CustomTooltipEntry[];
  label?: ReactNode;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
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

const RANK_LABELS = ['🥇', '🥈', '🥉'];

export default function AdminPage() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [userStats, setUserStats] = useState<AdminUserStats | null>(null);
  const [feedbackStats, setFeedbackStats] = useState<AdminFeedbackStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [feedbackFilter, setFeedbackFilter] = useState<FeedbackFilter>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) { setIsAdmin(false); return; }
    checkIsAdmin().then(setIsAdmin).catch(() => setIsAdmin(false));
  }, [user]);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [uResult, fResult] = await Promise.all([
        getAdminUserStats(),
        getAdminFeedbackStats(),
      ]);
      setUserStats(uResult);
      setFeedbackStats(fResult);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteFeedback(id);
      setFeedbackStats((current) => {
        // Delete buttons only render once feedbackStats is loaded, and it is
        // never set back to null.
        const prev = current!;
        return {
          ...prev,
          entries: prev.entries.filter((e) => e.id !== id),
          bugCount: prev.entries.filter((e) => e.id !== id && e.type === 'bug').length,
          suggestionCount: prev.entries.filter((e) => e.id !== id && e.type === 'suggestion').length,
        };
      });
    } catch {
      useUIStore.getState().pushError('Could not delete feedback');
    } finally {
      setDeletingId(null);
    }
  };

  const levelChartData = useMemo(() => userStats
    ? Object.entries(userStats.levelCounts)
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(([lvl, count]) => ({ level: `Lv ${lvl}`, count }))
    : [], [userStats]);

  const filteredFeedback = useMemo(() => feedbackStats
    ? feedbackFilter === 'all'
      ? feedbackStats.entries
      : feedbackStats.entries.filter((e) => e.type === feedbackFilter)
    : [], [feedbackStats, feedbackFilter]);

  if (isAdmin === null) {
    return (
      <div className="min-h-screen bg-app flex items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  if (isAdmin === false) {
    return (
      <div className="min-h-screen bg-app flex items-center justify-center p-6">
        <div className="text-center max-w-xs">
          <div className="w-12 h-12 rounded-2xl bg-surface-subtle flex items-center justify-center mx-auto mb-4" aria-hidden="true">
            <svg className="w-5 h-5 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-base font-semibold text-fg mb-1">Restricted access</h1>
          <p className="text-sm text-fg-subtle mb-6">This area is for administrators only.</p>
          <button
            type="button"
            onClick={() => navigate('/app')}
            className={`px-5 py-2.5 bg-inverse text-on-inverse text-sm font-medium rounded-xl hover:opacity-80 transition-[opacity,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS} focus-visible:ring-offset-2 focus-visible:ring-offset-app`}
          >
            Back to app
          </button>
        </div>
      </div>
    );
  }

  const TABS: AdminTab[] = ['overview', 'users', 'feedback'];

  return (
    <div className="min-h-screen bg-app text-fg-soft transition-colors">
      <div className={`${CONTAINER.content} ${GUTTER} py-12`}>

        {/* Header */}
        <div className="mb-10">
          <button
            type="button"
            onClick={() => navigate('/app')}
            className={`inline-flex items-center gap-2 text-sm text-accent-fg hover:underline underline-offset-2 mb-8 rounded transition-colors ${FOCUS}`}
          >
            <svg className="w-4 h-4" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to app
          </button>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-3xl font-bold text-fg">Admin</h1>
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-accent-500/10 border border-accent-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-500 motion-safe:animate-pulse" aria-hidden="true" />
                  <span className="text-xs font-semibold text-accent-fg">Live</span>
                </span>
              </div>
              <p className="text-sm text-fg-muted">FlowDesk dashboard overview</p>
            </div>
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className={`p-2 rounded-xl hover:bg-surface-subtle text-fg-icon hover:text-fg-icon-hover transition-[background-color,color,opacity,transform] duration-150 ease-out enabled:active:scale-[0.97] disabled:opacity-50 ${FOCUS}`}
              title="Refresh"
              aria-label="Refresh"
            >
              <svg className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-surface-subtle dark:bg-surface-subtle/60 rounded-xl w-fit mb-8" role="tablist" aria-label="Admin sections">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-[background-color,color,box-shadow] duration-150 ease-out ${FOCUS} ${
                activeTab === tab
                  ? 'bg-surface-selected text-fg shadow-sm'
                  : 'text-fg-muted hover:text-fg-label'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 motion-safe:animate-pulse" aria-busy="true" aria-label="Loading stats">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 rounded-2xl bg-surface border border-line" />
            ))}
          </div>
        ) : loadError ? (
          <div className="py-12 bg-surface rounded-2xl border border-line">
            <ErrorState message="Could not load admin stats" onRetry={load} />
          </div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.base, ease: EASE_OUT }}
          >

            {/* ── Overview ── */}
            {activeTab === 'overview' && userStats && feedbackStats && (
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
                  <div className="lg:col-span-2 bg-surface rounded-2xl border border-line p-6">
                    <p className="text-xs font-semibold text-fg-muted mb-5">User level distribution</p>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={levelChartData} barSize={24} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="4 4" stroke="currentColor" className="text-line-subtle" vertical={false} />
                          <XAxis dataKey="level" tick={{ fontSize: 12, fontWeight: 600, fill: CHART.axis }} axisLine={false} tickLine={false} dy={8} />
                          <YAxis tick={{ fontSize: 12, fontWeight: 600, fill: CHART.axis }} axisLine={false} tickLine={false} />
                          <Tooltip content={<CustomTooltip />} cursor={{ fill: CHART.cursor }} />
                          <Bar dataKey="count" name="Users" fill={CHART.accent} radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Feedback breakdown */}
                  <div className="bg-surface rounded-2xl border border-line p-6 flex flex-col">
                    <p className="text-xs font-semibold text-fg-muted mb-5">Feedback breakdown</p>
                    <div className="flex-1 flex items-center justify-center">
                      <div className="h-40 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={[
                                { name: 'Bugs', value: feedbackStats.bugCount },
                                { name: 'Ideas', value: feedbackStats.suggestionCount },
                              ]}
                              cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={6} dataKey="value"
                            >
                              <Cell fill={CHART.danger} />
                              <Cell fill={CHART.accent} />
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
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
                </div>

                {/* Activity over 7 days */}
                <div className="bg-surface rounded-2xl border border-line p-6">
                  <p className="text-xs font-semibold text-fg-muted mb-5">Feedback activity (7 days)</p>
                  <div className="h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={feedbackStats.dailyCounts}>
                        <defs>
                          <linearGradient id="feedGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={CHART.accent} stopOpacity={0.15} />
                            <stop offset="95%" stopColor={CHART.accent} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="4 4" stroke="currentColor" className="text-line-subtle" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 12, fontWeight: 600, fill: CHART.axis }} axisLine={false} tickLine={false} dy={8} />
                        <YAxis tick={{ fontSize: 12, fontWeight: 600, fill: CHART.axis }} axisLine={false} tickLine={false} width={24} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="count" name="Activity" stroke={CHART.accent} strokeWidth={2} fill="url(#feedGrad)" dot={{ fill: CHART.accent, r: 4, strokeWidth: 0 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {/* ── Users ── */}
            {activeTab === 'users' && userStats && (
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
            )}

            {/* ── Feedback ── */}
            {activeTab === 'feedback' && feedbackStats && (
              <div className="space-y-5">
                {/* Filter tabs */}
                <div className="flex gap-1 p-1 bg-surface-subtle dark:bg-surface-subtle/60 rounded-xl w-fit" role="group" aria-label="Filter feedback">
                  {([
                    { key: 'all',        label: `All`,        count: feedbackStats.entries.length },
                    { key: 'bug',        label: `Bugs`,       count: feedbackStats.bugCount },
                    { key: 'suggestion', label: `Ideas`,      count: feedbackStats.suggestionCount },
                  ] satisfies { key: FeedbackFilter; label: string; count: number }[]).map(({ key, label, count }) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={feedbackFilter === key}
                      onClick={() => setFeedbackFilter(key)}
                      className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-[background-color,color,box-shadow] duration-150 ease-out ${FOCUS} ${
                        feedbackFilter === key
                          ? 'bg-surface-selected text-fg shadow-sm'
                          : 'text-fg-muted hover:text-fg-label'
                      }`}
                    >
                      {label}
                      <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full tabular-nums ${
                        feedbackFilter === key
                          ? 'bg-accent-500/10 text-accent-fg'
                          : 'bg-surface-strong text-fg-subtle'
                      }`}>
                        {count}
                      </span>
                    </button>
                  ))}
                </div>

                {filteredFeedback.length === 0 ? (
                  <div className="text-center py-16 bg-surface rounded-2xl border border-line">
                    <p className="text-sm text-fg-subtle">No feedback yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredFeedback.map((entry, idx) => (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: DURATION.base, ease: EASE_OUT, delay: Math.min(idx, 8) * 0.03 }}
                        className="group bg-surface rounded-2xl border border-line p-5"
                      >
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="flex items-center gap-3 flex-wrap min-w-0">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                              entry.type === 'bug'
                                ? 'bg-danger-soft text-danger-fg-strong'
                                : 'bg-accent-500/10 text-accent-fg'
                            }`}>
                              {entry.type === 'bug'
                                ? <svg className="w-3 h-3" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                : <svg className="w-3 h-3" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                              }
                              {entry.type === 'bug' ? 'Bug' : 'Idea'}
                            </span>
                            <span className="text-sm font-medium text-fg truncate max-w-[12rem]" title={entry.profiles?.username || undefined}>@{entry.profiles?.username || 'anonymous'}</span>
                            <span className="text-xs text-fg-subtle">{timeAgo(entry.created_at)}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDelete(entry.id)}
                            disabled={deletingId === entry.id}
                            aria-label="Delete feedback"
                            className={`opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 p-1.5 rounded-lg hover:bg-danger-soft text-fg-faint hover:text-danger transition-[opacity,background-color,color] duration-150 ease-out disabled:opacity-50 shrink-0 ${FOCUS}`}
                          >
                            <svg className="w-4 h-4" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                        <p className="text-sm text-fg-body leading-relaxed break-words [overflow-wrap:anywhere]">"{entry.message}"</p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </motion.div>
        )}

        {/* Footer */}
        <footer className="mt-20 pt-8 border-t border-line text-center">
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-semibold uppercase tracking-widest text-fg-subtle">
            <Link to="/" className={`hover:text-accent-fg rounded transition-colors ${FOCUS}`}>Home</Link>
            <span aria-hidden="true">•</span>
            <Link to="/faq" className={`hover:text-accent-fg rounded transition-colors ${FOCUS}`}>FAQ</Link>
            <span aria-hidden="true">•</span>
            <Link to="/changelog" className={`hover:text-accent-fg rounded transition-colors ${FOCUS}`}>Changelog</Link>
            <span aria-hidden="true">•</span>
            <Link to="/terms" className={`hover:text-accent-fg rounded transition-colors ${FOCUS}`}>Terms</Link>
            <span aria-hidden="true">•</span>
            <Link to="/privacy" className={`hover:text-accent-fg rounded transition-colors ${FOCUS}`}>Privacy</Link>
          </nav>
          <p className="mt-6 text-xs font-medium text-fg-ghost uppercase tracking-[0.2em]">
            © 2026 FlowDesk · Built for focus
          </p>
        </footer>

      </div>
    </div>
  );
}
