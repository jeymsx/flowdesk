import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';
import { useProfileStore } from '../../store/profileStore';
import { useWidgetStore } from '../../store/widgetStore';
import { useEventsStore } from '../../store/eventsStore';
import { useTagsStore } from '../../store/tagsStore';
import { useGamificationStore, computeLevel, getLevelTitle } from '../../store/gamificationStore';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useDialog } from '../../hooks/useDialog';
import { useShallow } from 'zustand/react/shallow';
import { checkIsAdmin } from '../../services/admin';
import { toDateStr, computeStreak } from '../../lib/dates';
import ConfirmModal from '../../components/ConfirmModal';
import DemoSignupPrompt from '../../components/DemoSignupPrompt';
import WeeklyRecapModal from '../../components/gamification/WeeklyRecapModal';
import FeedbackModal from '../../components/FeedbackModal';
import LeaderboardModal from '../../components/LeaderboardModal';
import SidebarHeader from './SidebarHeader';
import { QuickAddButton, QuickAddPopover } from './QuickAdd';
import WidgetsSection from './WidgetsSection';
import SavedLayoutsSection from './SavedLayoutsSection';
import ProgressSection from './ProgressSection';
import SidebarFooter from './SidebarFooter';
import { UserMenuPopover, HelpPopover } from './UserMenu';
import ProfileModal from './ProfileModal';
import ChangelogDrawer from './ChangelogDrawer';
import SignOutDialog from './SignOutDialog';
import { useQuickAdd } from './useQuickAdd';
import { useUsernameEdit } from './useUsernameEdit';
import type { ProgressStats } from './types';

export default function Sidebar() {
  const { sidebarOpen, toggleSidebar, darkMode, toggleDarkMode, layoutLocked, toggleLayoutLocked, focusRunning, setLeaveGuardPending, isDemo, exitDemo } = useUIStore(
    useShallow((s) => ({
      sidebarOpen: s.sidebarOpen,
      toggleSidebar: s.toggleSidebar,
      darkMode: s.darkMode,
      toggleDarkMode: s.toggleDarkMode,
      layoutLocked: s.layoutLocked,
      toggleLayoutLocked: s.toggleLayoutLocked,
      focusRunning: s.focusRunning,
      setLeaveGuardPending: s.setLeaveGuardPending,
      isDemo: s.isDemo,
      exitDemo: s.exitDemo,
    }))
  );
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const navigate = useNavigate();
  const { profile, updateUsername } = useProfileStore(
    useShallow((s) => ({ profile: s.profile, updateUsername: s.updateUsername }))
  );
  const { allWidgets, visibleWidgetIds, toggleWidget, resetLayout, savedLayouts, activeSavedLayoutId, saveCurrentLayout, applySavedLayout, renameSavedLayout, deleteSavedLayout } = useWidgetStore(
    useShallow((s) => ({
      allWidgets: s.allWidgets,
      visibleWidgetIds: s.visibleWidgetIds,
      toggleWidget: s.toggleWidget,
      resetLayout: s.resetLayout,
      savedLayouts: s.savedLayouts,
      activeSavedLayoutId: s.activeSavedLayoutId,
      saveCurrentLayout: s.saveCurrentLayout,
      applySavedLayout: s.applySavedLayout,
      renameSavedLayout: s.renameSavedLayout,
      deleteSavedLayout: s.deleteSavedLayout,
    }))
  );
  const { canInstall, install } = usePWAInstall();

  const events = useEventsStore((s) => s.events);
  const addEvent = useEventsStore((s) => s.addEvent);
  const { tags, addTag, load: loadTags } = useTagsStore(
    useShallow((s) => ({ tags: s.tags, addTag: s.addTag, load: s.load }))
  );

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [warnFocusHide, setWarnFocusHide] = useState(false);
  const [showChangelog, setShowChangelog] = useState(false);
  const [showDemoPrompt, setShowDemoPrompt] = useState(false);
  const [showWeeklyRecap, setShowWeeklyRecap] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // User menu & profile states
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [signOutConfirm, setSignOutConfirm] = useState(false);

  const { xp, loaded: gamLoaded } = useGamificationStore(
    useShallow((s) => ({ xp: s.xp, loaded: s.loaded }))
  );
  const { level, xpInLevel, xpToNext } = computeLevel(xp);
  const levelTitle = getLevelTitle(level);
  const addTaskBtnRef = useRef<HTMLButtonElement>(null);
  const userBtnRef = useRef<HTMLButtonElement>(null);
  const helpBtnRef = useRef<HTMLDivElement>(null);
  const profilePanelRef = useRef<HTMLDivElement>(null);
  const changelogPanelRef = useRef<HTMLDivElement>(null);
  const signOutPanelRef = useRef<HTMLDivElement>(null);

  const today = toDateStr(new Date());
  const { todayDone, todayTotal, streak } = useMemo(() => {
    const todayEvts = events.filter((e) => {
      const end = e.end_date || e.start_date;
      return e.start_date <= today && end >= today;
    });
    return {
      todayDone: todayEvts.filter((e) => e.completed).length,
      todayTotal: todayEvts.length,
      streak: computeStreak(events),
    };
  }, [events, today]);
  const stats: ProgressStats = { xp, level, levelTitle, xpInLevel, xpToNext, streak, todayDone, todayTotal };

  useEffect(() => { if (user?.id) loadTags(user.id); }, [user?.id, loadTags]);

  useEffect(() => {
    if (!user) { setIsAdmin(false); return; }
    checkIsAdmin().then(setIsAdmin).catch(() => setIsAdmin(false));
  }, [user]);

  // Quick-add popover: open state, form fields and submit.
  const quickAdd = useQuickAdd({ userId: user?.id, today, addEvent });
  const { showQuickAdd, openQuickAdd, closeQuickAdd } = quickAdd;

  const displayName = profile?.username || user?.email?.split('@')[0] || 'User';
  const initial = displayName[0]?.toUpperCase() ?? '?';
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : null;
  // Username editing (debounced availability check). Called after the effects
  // above so effect order is unchanged.
  const usernameEdit = useUsernameEdit({ userId: user?.id, currentUsername: profile?.username, displayName, updateUsername });
  const { cancelUsernameEdit } = usernameEdit;

  const closeProfile = () => { setShowProfile(false); cancelUsernameEdit(); };
  const closeUserMenu = () => { setShowUserMenu(false); setHelpOpen(false); };

  // Modal panels: focus-in, Tab trap, Escape (topmost only) and focus restore.
  useDialog(profilePanelRef, { open: showProfile, onClose: closeProfile });
  useDialog(changelogPanelRef, { open: showChangelog, onClose: () => setShowChangelog(false) });
  useDialog(signOutPanelRef, { open: signOutConfirm, onClose: () => setSignOutConfirm(false) });

  // Escape closes these popovers. Popovers inside the quick-add form (tags,
  // hex picker) handle Escape first and stop it.
  useEscapeKey(showQuickAdd, () => { closeQuickAdd(); addTaskBtnRef.current?.focus(); });
  useEscapeKey(showUserMenu, () => {
    if (helpOpen) { setHelpOpen(false); return; }
    closeUserMenu();
    userBtnRef.current?.focus();
  });

  return (
    <aside
      aria-label="Sidebar"
      className={`fixed top-0 left-0 h-full z-sidebar flex flex-col border-r transition-[width] duration-200 ease-out bg-gradient-to-b from-surface to-surface-well/70 dark:to-surface-well border-line/80 dark:border-line ${
        sidebarOpen ? 'w-60' : 'w-16'
      }`}
    >
      {/* ── Logo + Collapse toggle ── */}
      <SidebarHeader
        sidebarOpen={sidebarOpen}
        isDemo={isDemo}
        layoutLocked={layoutLocked}
        onLogoClick={() => { if (focusRunning) { setLeaveGuardPending('/'); } else { navigate('/'); } }}
        onToggleLayoutLocked={toggleLayoutLocked}
        onToggleSidebar={toggleSidebar}
      />

      {/* ── Quick-Add Task ── */}
      {!isDemo && (
        <QuickAddButton
          buttonRef={addTaskBtnRef}
          sidebarOpen={sidebarOpen}
          expanded={showQuickAdd}
          onOpen={openQuickAdd}
        />
      )}

      {/* ── Quick-Add Popover (portal) ── */}
      {!isDemo && showQuickAdd && (
        <QuickAddPopover
          quickAdd={quickAdd}
          anchorRef={addTaskBtnRef}
          sidebarOpen={sidebarOpen}
          today={today}
          tags={tags}
          onCreateTag={(name) => addTag(user!.id, name)}
        />
      )}

      {/* ── Scrollable middle ── */}
      <div className="flex-1 overflow-y-auto py-2 px-3 space-y-1 min-h-0">
        <WidgetsSection
          sidebarOpen={sidebarOpen}
          isDemo={isDemo}
          focusRunning={focusRunning}
          allWidgets={allWidgets}
          visibleWidgetIds={visibleWidgetIds}
          toggleWidget={toggleWidget}
          onDemoLocked={() => setShowDemoPrompt(true)}
          onWarnFocusHide={() => setWarnFocusHide(true)}
        />

        {/* Renders nothing in demo mode */}
        <SavedLayoutsSection
          isDemo={isDemo}
          sidebarOpen={sidebarOpen}
          savedLayouts={savedLayouts}
          activeSavedLayoutId={activeSavedLayoutId}
          saveCurrentLayout={saveCurrentLayout}
          applySavedLayout={applySavedLayout}
          renameSavedLayout={renameSavedLayout}
          onRequestDelete={(id) => setConfirmDeleteId(id)}
        />

        <ProgressSection
          isDemo={isDemo}
          sidebarOpen={sidebarOpen}
          gamLoaded={gamLoaded}
          stats={stats}
          onDemoPrompt={() => setShowDemoPrompt(true)}
          onOpenWeeklyRecap={() => setShowWeeklyRecap(true)}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
        />
      </div>


      {/* ── Bottom: User button (or demo actions) ── */}
      <SidebarFooter
        isDemo={isDemo}
        sidebarOpen={sidebarOpen}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onExitDemo={() => { exitDemo(); navigate('/'); }}
        onSignUp={() => navigate('/signup')}
        userBtnRef={userBtnRef}
        showUserMenu={showUserMenu}
        onToggleUserMenu={() => { setShowUserMenu(!showUserMenu); setHelpOpen(false); }}
        displayName={displayName}
        initial={initial}
        email={user?.email}
      />

      {/* ── User menu popover (portal) ── */}
      {!isDemo && showUserMenu && (
        <UserMenuPopover
          anchorRef={userBtnRef}
          helpBtnRef={helpBtnRef}
          sidebarOpen={sidebarOpen}
          displayName={displayName}
          initial={initial}
          email={user?.email}
          darkMode={darkMode}
          isAdmin={isAdmin}
          canInstall={canInstall}
          install={install}
          helpOpen={helpOpen}
          onToggleHelp={() => setHelpOpen(!helpOpen)}
          onClose={closeUserMenu}
          onToggleDarkMode={toggleDarkMode}
          onOpenProfile={() => setShowProfile(true)}
          onResetLayout={() => setConfirmReset(true)}
          onSignOut={() => setSignOutConfirm(true)}
        />
      )}

      {/* ── Help nested popover (portal) ── */}
      {!isDemo && showUserMenu && helpOpen && (
        <HelpPopover
          anchorRef={helpBtnRef}
          onClose={closeUserMenu}
          onOpenChangelog={() => setShowChangelog(true)}
          onOpenFeedback={() => setShowFeedback(true)}
        />
      )}

      {/* ── Profile modal (portal) ── */}
      {showProfile && (
        <ProfileModal
          panelRef={profilePanelRef}
          onClose={closeProfile}
          displayName={displayName}
          username={profile?.username || displayName}
          initial={initial}
          email={user?.email}
          memberSince={memberSince}
          stats={stats}
          usernameEdit={usernameEdit}
        />
      )}

      {/* ── Changelog right-side drawer (portal) ── */}
      {showChangelog && (
        <ChangelogDrawer panelRef={changelogPanelRef} onClose={() => setShowChangelog(false)} />
      )}

      {/* ── Modals ── */}
      {showDemoPrompt && <DemoSignupPrompt onClose={() => setShowDemoPrompt(false)} />}
      {showWeeklyRecap && <WeeklyRecapModal onClose={() => setShowWeeklyRecap(false)} />}
      {showFeedback && <FeedbackModal onClose={() => setShowFeedback(false)} />}
      {showLeaderboard && <LeaderboardModal onClose={() => setShowLeaderboard(false)} />}

      {warnFocusHide && (
        <ConfirmModal
          title="Focus timer is running"
          message="Hiding the widget will stop your active timer session. Are you sure?"
          confirmLabel="Hide anyway"
          onConfirm={() => { toggleWidget('focus-1'); setWarnFocusHide(false); }}
          onCancel={() => setWarnFocusHide(false)}
        />
      )}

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
          onConfirm={() => { resetLayout(); setConfirmReset(false); }}
          onCancel={() => setConfirmReset(false)}
        />
      )}
      {/* ── Sign out confirmation modal (portal) ── */}
      {signOutConfirm && (
        <SignOutDialog
          panelRef={signOutPanelRef}
          onCancel={() => setSignOutConfirm(false)}
          onConfirm={() => { setSignOutConfirm(false); signOut(); navigate('/'); }}
        />
      )}
    </aside>
  );
}
