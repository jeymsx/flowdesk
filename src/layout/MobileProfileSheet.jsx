import { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useUIStore } from '../store/uiStore';
import { useAuthStore } from '../store/authStore';
import { useProfileStore } from '../store/profileStore';
import { useWidgetStore } from '../store/widgetStore';
import { useEventsStore } from '../store/eventsStore';
import { useGamificationStore, computeLevel, getLevelTitle } from '../store/gamificationStore';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { toDateStr, computeStreak } from '../lib/dates';
import BottomSheet from './BottomSheet';
import ConfirmModal from '../components/ConfirmModal';
import DailyChallenges from '../components/gamification/DailyChallenges';
import WeeklyRecapModal from '../components/gamification/WeeklyRecapModal';
import LeaderboardModal from '../components/LeaderboardModal';
import { SkeletonBlock, SkeletonLine } from '../components/Skeleton';
import { ACCENT_GLOW } from '../components/ui';

// Keyboard focus ring for full-width rows (inset so the rounded row clips it).
const ROW_FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-500';
const ROW = `w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl hover:bg-surface-muted transition-colors ${ROW_FOCUS}`;
const ICON_BTN = 'p-2 rounded-xl text-fg-icon transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500';

export default function MobileProfileSheet() {
  const { showMobileProfile, setShowMobileProfile, darkMode, toggleDarkMode, layoutLocked, toggleLayoutLocked, setShowUsernameModal } = useUIStore(
    useShallow((s) => ({
      showMobileProfile: s.showMobileProfile,
      setShowMobileProfile: s.setShowMobileProfile,
      darkMode: s.darkMode,
      toggleDarkMode: s.toggleDarkMode,
      layoutLocked: s.layoutLocked,
      toggleLayoutLocked: s.toggleLayoutLocked,
      setShowUsernameModal: s.setShowUsernameModal,
    }))
  );
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const profile = useProfileStore((s) => s.profile);
  const { savedLayouts, activeSavedLayoutId, applySavedLayout, renameSavedLayout, deleteSavedLayout, saveCurrentLayout, resetLayout } = useWidgetStore(
    useShallow((s) => ({
      savedLayouts: s.savedLayouts,
      activeSavedLayoutId: s.activeSavedLayoutId,
      applySavedLayout: s.applySavedLayout,
      renameSavedLayout: s.renameSavedLayout,
      deleteSavedLayout: s.deleteSavedLayout,
      saveCurrentLayout: s.saveCurrentLayout,
      resetLayout: s.resetLayout,
    }))
  );
  const { canInstall, install } = usePWAInstall();

  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [showSaveInput, setShowSaveInput] = useState(false);
  const [savingName, setSavingName] = useState('');
  const [showWeeklyRecap, setShowWeeklyRecap] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const { xp, loaded: gamLoaded } = useGamificationStore(
    useShallow((s) => ({ xp: s.xp, loaded: s.loaded }))
  );
  const { level, xpInLevel, xpToNext } = computeLevel(xp);
  const levelTitle = getLevelTitle(level);
  const events = useEventsStore((s) => s.events);
  const streak = computeStreak(events);
  const today = toDateStr(new Date());
  const todayEvents = events.filter((e) => {
    const end = e.end_date || e.start_date;
    return e.start_date <= today && end >= today;
  });
  const todayDone = todayEvents.filter((e) => e.completed).length;
  const todayTotal = todayEvents.length;

  const displayName = profile?.username || user?.email?.split('@')[0] || 'User';
  const initial = displayName[0]?.toUpperCase() ?? '?';
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : null;

  const handleSignOut = () => {
    setConfirmSignOut(false);
    setShowMobileProfile(false);
    signOut();
  };

  return (
    <>
      <BottomSheet
        open={showMobileProfile}
        onClose={() => setShowMobileProfile(false)}
        title="Profile"
        maxHeight="90vh"
      >
        <div className="px-4 py-3 space-y-1 pb-8">
          {/* User info */}
          <div className="flex items-center gap-4 px-4 py-4 mb-2">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center text-white text-xl font-bold shrink-0" aria-hidden="true">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-base font-bold text-fg truncate">{displayName}</p>
              {user?.email && <p className="text-xs text-fg-subtle truncate">{user.email}</p>}
              {memberSince && <p className="text-[10px] text-fg-subtle mt-0.5">Member since {memberSince}</p>}
            </div>
          </div>

          {/* Change username */}
          <button
            type="button"
            onClick={() => { setShowUsernameModal(true); setShowMobileProfile(false); }}
            className={ROW}
          >
            <svg className="w-5 h-5 shrink-0 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="text-sm font-medium text-fg-secondary">Change username</span>
          </button>

          {/* Divider */}
          <div className="pt-1 pb-1 border-t border-line-subtle mx-2" />

          {/* Progress / Gamification */}
          {!gamLoaded && (
            // Same height as the block's heading + XP row, so nothing below jumps when it loads.
            <div className="px-1" aria-busy="true">
              <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-fg-subtle">Progress</p>
              <div className="px-3 py-3" aria-hidden="true">
                <div className="flex items-center justify-between mb-2">
                  <SkeletonLine className="h-5 w-28" />
                  <SkeletonLine className="h-5 w-14" />
                </div>
                <SkeletonBlock className="h-1.5 rounded-full" />
                <div className="h-[15px] mt-1" />
              </div>
            </div>
          )}
          {gamLoaded && (
            <div className="px-1">
              <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-fg-subtle">Progress</p>

              {/* XP bar */}
              <button
                type="button"
                onClick={() => setShowWeeklyRecap(true)}
                aria-haspopup="dialog"
                className={`w-full px-3 py-3 rounded-2xl hover:bg-surface-muted transition-colors group text-left ${ROW_FOCUS}`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <svg className="w-3.5 h-3.5 text-yellow-500 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    <span className="text-sm font-bold text-fg shrink-0">Level {level}</span>
                    <span className="text-xs text-fg-subtle truncate min-w-0">{levelTitle}</span>
                  </div>
                  <span className="text-sm font-semibold text-accent-500 tabular-nums shrink-0">{xp.toLocaleString()} XP</span>
                </div>
                <div className="h-1.5 rounded-full bg-surface-subtle">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-accent-400 to-accent-500 transition-[width] duration-200 ease-out"
                    style={{ width: `${(xpInLevel / xpToNext) * 100}%`, boxShadow: `0 0 6px ${ACCENT_GLOW.strong}` }}
                  />
                </div>
                <p className="text-[10px] text-fg-icon mt-1 opacity-0 group-hover:opacity-100 transition-opacity">View weekly recap →</p>
              </button>

              {/* Streak + tasks */}
              {(streak > 0 || todayTotal > 0) && (
                <div className="px-3 py-1 flex gap-4">
                  {streak > 0 && (
                    <div className="flex items-center gap-1.5 text-fg-muted">
                      <svg className="w-4 h-4 text-accent-500 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 tabular-nums">{streak}d streak</span>
                    </div>
                  )}
                  {todayTotal > 0 && (
                    <div className="flex items-center gap-1.5 text-fg-muted">
                      <svg className="w-4 h-4 text-accent-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 tabular-nums">{todayDone}/{todayTotal} tasks</span>
                    </div>
                  )}
                </div>
              )}

              {/* Daily Challenges */}
              <div className="px-3 py-2">
                <DailyChallenges />
              </div>

              {/* Leaderboard button */}
              <button
                type="button"
                onClick={() => setShowLeaderboard(true)}
                aria-haspopup="dialog"
                className={ROW}
              >
                <svg className="w-5 h-5 shrink-0 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span className="text-sm font-medium text-fg-secondary">Leaderboard</span>
              </button>
            </div>
          )}

          {/* Divider */}
          <div className="pt-1 pb-1 border-t border-line-subtle mx-2" />

          {/* Saved layouts */}
          <div className="px-1">
            <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-fg-subtle">Saved Layouts</p>
            {savedLayouts.map((sl) => (
              <div key={sl.id} className="flex items-center gap-2 px-3 py-2.5 rounded-2xl hover:bg-surface-muted">
                {editingId === sl.id ? (
                  <form
                    className="flex-1 flex items-center gap-2 min-w-0"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (editingName.trim()) renameSavedLayout(sl.id, editingName.trim());
                      setEditingId(null);
                    }}
                  >
                    <input
                      autoFocus
                      aria-label="Layout name"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onBlur={() => { if (editingName.trim()) renameSavedLayout(sl.id, editingName.trim()); setEditingId(null); }}
                      onKeyDown={(e) => e.key === 'Escape' && setEditingId(null)}
                      className="flex-1 min-w-0 text-sm px-3 py-1.5 rounded-xl border border-accent-400 bg-white dark:bg-gray-800 text-fg outline-none"
                    />
                  </form>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => applySavedLayout(sl.id)}
                      aria-current={activeSavedLayoutId === sl.id ? 'true' : undefined}
                      className={`flex-1 min-w-0 flex items-center gap-2 text-left text-sm font-medium text-fg-secondary rounded-lg ${ROW_FOCUS}`}
                    >
                      {activeSavedLayoutId === sl.id && (
                        <span className="w-1.5 h-1.5 rounded-full bg-accent-500 shrink-0" aria-hidden="true" />
                      )}
                      <span className="truncate">{sl.name}</span>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label="Rename layout"
                        onClick={() => { setEditingId(sl.id); setEditingName(sl.name); }}
                        className={`${ICON_BTN} hover:bg-surface-strong`}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        aria-label="Delete layout"
                        onClick={() => setConfirmDeleteId(sl.id)}
                        className={`${ICON_BTN} hover:bg-danger-soft-hover hover:text-danger`}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}

            {/* Save current */}
            {showSaveInput ? (
              <form
                className="flex items-center gap-2 px-3 py-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (savingName.trim()) {
                    saveCurrentLayout(savingName.trim());
                    setSavingName('');
                    setShowSaveInput(false);
                  }
                }}
              >
                <input
                  autoFocus
                  aria-label="New layout name"
                  value={savingName}
                  onChange={(e) => setSavingName(e.target.value)}
                  onBlur={() => { if (!savingName.trim()) setShowSaveInput(false); }}
                  onKeyDown={(e) => { if (e.key === 'Escape') { setShowSaveInput(false); setSavingName(''); } }}
                  placeholder="Layout name…"
                  className="flex-1 min-w-0 text-sm px-3 py-2 rounded-xl border border-line-heavy bg-white dark:bg-gray-800 text-fg placeholder-fg-placeholder outline-none focus:border-accent-400"
                />
                <button
                  type="submit"
                  disabled={!savingName.trim()}
                  className="px-3 py-2 text-sm rounded-xl bg-accent-500 text-white disabled:opacity-40 transition-transform duration-150 ease-out enabled:active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                >
                  Save
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowSaveInput(true)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-2xl text-sm font-medium text-accent-500 hover:bg-accent-500/10 transition-colors ${ROW_FOCUS}`}
              >
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Save current layout
              </button>
            )}
          </div>

          {/* Divider */}
          <div className="pt-1 pb-1 border-t border-line-subtle mx-2" />

          {/* Lock toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={layoutLocked}
            onClick={toggleLayoutLocked}
            className={ROW}
          >
            <svg
              className={`w-5 h-5 shrink-0 ${layoutLocked ? 'text-accent-500' : 'text-fg-icon'}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d={layoutLocked
                ? 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'
                : 'M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z'}
              />
            </svg>
            <span className="flex-1 text-left text-sm font-medium text-fg-secondary">
              {layoutLocked ? 'Unlock widgets' : 'Lock widgets in place'}
            </span>
            <div aria-hidden="true" className={`w-11 h-6 shrink-0 rounded-full transition-colors ${layoutLocked ? 'bg-accent-500' : 'bg-surface-strong'}`}>
              <div className={`w-5 h-5 bg-white rounded-full m-0.5 shadow-sm transition-transform ${layoutLocked ? 'translate-x-5' : 'translate-x-0'}`} />
            </div>
          </button>

          {/* Dark mode toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={darkMode}
            onClick={toggleDarkMode}
            className={ROW}
          >
            <svg className="w-5 h-5 shrink-0 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d={darkMode
                ? 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z'
                : 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z'}
              />
            </svg>
            <span className="flex-1 text-left text-sm font-medium text-fg-secondary">
              {darkMode ? 'Light mode' : 'Dark mode'}
            </span>
            <div aria-hidden="true" className={`w-11 h-6 shrink-0 rounded-full transition-colors ${darkMode ? 'bg-accent-500' : 'bg-surface-strong'}`}>
              <div className={`w-5 h-5 bg-white rounded-full m-0.5 shadow-sm transition-transform ${darkMode ? 'translate-x-5' : 'translate-x-0'}`} />
            </div>
          </button>

          {/* Install app */}
          <button
            type="button"
            onClick={() => {
              if (canInstall) install();
              else alert('Open browser menu → "Install FlowDesk" to install as an app.');
            }}
            className={ROW}
          >
            <svg className="w-5 h-5 shrink-0 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span className="text-sm font-medium text-fg-secondary">Install App</span>
          </button>

          {/* Buy me a coffee */}
          <button
            type="button"
            onClick={() => window.open('https://ko-fi.com/flowdesk', '_blank', 'noopener,noreferrer')}
            className={ROW}
          >
            <svg className="w-5 h-5 shrink-0 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" />
            </svg>
            <span className="text-sm font-medium text-fg-secondary">Buy me a coffee</span>
          </button>

          {/* Reset Layout */}
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className={ROW}
          >
            <svg className="w-5 h-5 shrink-0 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span className="text-sm font-medium text-fg-secondary">Reset Layout</span>
          </button>

          {/* Divider */}
          <div className="pt-1 pb-1 border-t border-line-subtle mx-2" />

          {/* Sign out */}
          <button
            type="button"
            onClick={() => setConfirmSignOut(true)}
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl hover:bg-danger-soft transition-colors ${ROW_FOCUS}`}
          >
            <svg className="w-5 h-5 shrink-0 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="text-sm font-medium text-danger-fg">Sign Out</span>
          </button>

          <div style={{ height: 'max(env(safe-area-inset-bottom), 12px)' }} />
        </div>
      </BottomSheet>

      {confirmDeleteId && (
        <ConfirmModal
          title="Delete saved layout"
          message={`"${savedLayouts.find((s) => s.id === confirmDeleteId)?.name}" will be permanently deleted.`}
          confirmLabel="Delete"
          onConfirm={() => { deleteSavedLayout(confirmDeleteId); setConfirmDeleteId(null); }}
          onCancel={() => setConfirmDeleteId(null)}
        />
      )}
      {confirmReset && (
        <ConfirmModal
          title="Reset layout?"
          confirmLabel="Reset"
          onConfirm={() => { resetLayout(); setConfirmReset(false); setShowMobileProfile(false); }}
          onCancel={() => setConfirmReset(false)}
        />
      )}
      {confirmSignOut && (
        <ConfirmModal
          title="Sign out?"
          confirmLabel="Sign out"
          onConfirm={handleSignOut}
          onCancel={() => setConfirmSignOut(false)}
        />
      )}
      {showWeeklyRecap && <WeeklyRecapModal onClose={() => setShowWeeklyRecap(false)} />}
      {showLeaderboard && <LeaderboardModal onClose={() => setShowLeaderboard(false)} />}
    </>
  );
}
