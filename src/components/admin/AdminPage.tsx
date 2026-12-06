import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { Spinner, ErrorState } from '../ui';
import { DURATION, EASE_OUT } from '../ui/motion';
import { CONTAINER, GUTTER } from '../ui/layout';
import { FOCUS_RING } from '../ui/focus';
import { useAdminData } from './useAdminData';
import RestrictedAccess from './RestrictedAccess';
import AdminHeader from './AdminHeader';
import OverviewTab from './OverviewTab';
import UsersTab from './UsersTab';
import FeedbackTab from './FeedbackTab';
import AdminFooter from './AdminFooter';
import type { AdminTab, FeedbackFilter } from './adminUtils';

export default function AdminPage() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const { isAdmin, userStats, feedbackStats, loading, loadError, deletingId, load, handleDelete } = useAdminData(user);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [feedbackFilter, setFeedbackFilter] = useState<FeedbackFilter>('all');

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
    return <RestrictedAccess onBack={() => navigate('/app')} />;
  }

  const TABS: AdminTab[] = ['overview', 'users', 'feedback'];

  return (
    <div className="min-h-screen bg-app text-fg-soft transition-colors">
      <div className={`${CONTAINER.content} ${GUTTER} py-12`}>

        {/* Header */}
        <AdminHeader loading={loading} onBack={() => navigate('/app')} onRefresh={load} />

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-surface-subtle dark:bg-surface-subtle/60 rounded-xl w-fit mb-8" role="tablist" aria-label="Admin sections">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-[background-color,color,box-shadow] duration-150 ease-out ${FOCUS_RING} ${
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
              <OverviewTab userStats={userStats} feedbackStats={feedbackStats} levelChartData={levelChartData} />
            )}

            {/* ── Users ── */}
            {activeTab === 'users' && userStats && (
              <UsersTab userStats={userStats} />
            )}

            {/* ── Feedback ── */}
            {activeTab === 'feedback' && feedbackStats && (
              <FeedbackTab
                feedbackStats={feedbackStats}
                filteredFeedback={filteredFeedback}
                feedbackFilter={feedbackFilter}
                onFilterChange={setFeedbackFilter}
                deletingId={deletingId}
                onDelete={handleDelete}
              />
            )}

          </motion.div>
        )}

        {/* Footer */}
        <AdminFooter />

      </div>
    </div>
  );
}
