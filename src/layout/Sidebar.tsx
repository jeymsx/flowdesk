import { useState, useRef, useEffect, useMemo, useId, type AriaAttributes, type FormEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '../store/uiStore';
import { useAuthStore } from '../store/authStore';
import { useProfileStore } from '../store/profileStore';
import { useWidgetStore } from '../store/widgetStore';
import { useEventsStore } from '../store/eventsStore';
import { useTagsStore } from '../store/tagsStore';
import { useGamificationStore, computeLevel, getLevelTitle } from '../store/gamificationStore';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { useDialog } from '../hooks/useDialog';
import { RELEASES, LATEST_RELEASE, COLOR_MAP, DOT_MAP } from '../data/changelog';
import { checkUsernameAvailable, validateUsername } from '../services/profiles';
import type { UsernameProblem } from '../types/domain';
import { useShallow } from 'zustand/react/shallow';
import { checkIsAdmin } from '../services/admin';
import { toDateStr, computeStreak } from '../lib/dates';
import { WIDGET_ICONS } from './widgetIcons';
import ConfirmModal from '../components/ConfirmModal';
import TagSelector from '../components/TagSelector';
import DemoSignupPrompt from '../components/DemoSignupPrompt';
import DailyChallenges from '../components/gamification/DailyChallenges';
import WeeklyRecapModal from '../components/gamification/WeeklyRecapModal';
import FeedbackModal from '../components/FeedbackModal';
import LeaderboardModal from '../components/LeaderboardModal';
import HexPickerBtn from '../components/HexPickerBtn';
import { SkeletonBlock, SkeletonLine } from '../components/Skeleton';
import { Button, IconButton, Input, Textarea, CloseIcon, Spinner, EVENT_COLORS, ACCENT_GLOW } from '../components/ui';
import { DURATION, EASE_OUT } from '../components/ui/motion';


type UsernameStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'same' | 'error';

// Keyboard focus ring for rows/buttons inside the sidebar and its popovers.
const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500';
const PRESS = 'transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97]';

const USERNAME_ERRORS: Record<UsernameProblem, string> = {
  short: 'At least 3 characters',
  long: 'Max 20 characters',
  chars: 'Letters, numbers, underscores only',
};

// Literal classes so Tailwind can see them (no `w-${size}`).
type IconSize = 4 | 5;
const ICON_SIZE: Record<IconSize, string> = { 4: 'w-4 h-4', 5: 'w-5 h-5' };

interface IconProps {
  d: string;
  size?: IconSize;
}

function Icon({ d, size = 5 }: IconProps) {
  return (
    <svg className={`${ICON_SIZE[size] ?? ICON_SIZE[5]} shrink-0`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}

interface SidebarBtnProps {
  icon: string;
  label: string;
  collapsed: boolean;
  onClick: () => void;
  danger?: boolean;
  highlight?: boolean;
}

function SidebarBtn({ icon, label, collapsed, onClick, danger = false, highlight = false }: SidebarBtnProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${FOCUS} ${
        highlight
          ? 'text-accent-fg hover:bg-accent-500/10'
          : danger
          ? 'text-danger-fg hover:bg-danger-soft'
          : 'text-fg-muted hover:bg-surface-subtle hover:text-fg'
      }`}
    >
      <Icon d={icon} />
      {!collapsed && <span>{label}</span>}
    </button>
  );
}

// Row used inside the user menu popover
interface MenuRowProps {
  iconD: string;
  label: string;
  onClick: () => void;
  danger?: boolean;
  hasChevron?: boolean;
  badge?: string | null;
  isOpen?: boolean;
  expanded?: boolean;
  haspopup?: AriaAttributes['aria-haspopup'];
}

function MenuRow({ iconD, label, onClick, danger = false, hasChevron = false, badge = null, isOpen = false, expanded, haspopup }: MenuRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      aria-haspopup={haspopup}
      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${FOCUS} ${
        danger
          ? 'text-danger hover:bg-danger-soft'
          : 'text-fg-secondary hover:bg-surface-subtle hover:text-fg'
      }`}
    >
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d={iconD} />
      </svg>
      <span className="flex-1 text-left">{label}</span>
      {badge && (
        <span className="px-1.5 py-0.5 rounded-full text-xs font-bold bg-accent-500 text-on-accent leading-none">{badge}</span>
      )}
      {hasChevron && (
        <svg className={`w-3.5 h-3.5 text-fg-icon transition-transform duration-150 ${isOpen ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      )}
    </button>
  );
}

// Height-animated disclosure. Uses grid rows (0fr ↔ 1fr) instead of a fixed
// max-height, so long content is never clipped. Collapsed content is inert,
// so keyboard users can't tab into invisible controls.
interface CollapsibleProps {
  open: boolean;
  id: string;
  children: ReactNode;
}

function Collapsible({ open, id, children }: CollapsibleProps) {
  return (
    <div
      id={id}
      inert={open ? undefined : ''}
      className={`grid transition-[grid-template-rows] duration-200 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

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

  const [widgetsOpen, setWidgetsOpen] = useState(true);
  const [layoutsOpen, setLayoutsOpen] = useState(true);
  const [progressOpen, setProgressOpen] = useState(true);
  const [savingName, setSavingName] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [warnFocusHide, setWarnFocusHide] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickDesc, setQuickDesc] = useState('');
  const [quickEndDate, setQuickEndDate] = useState('');
  const [quickColor, setQuickColor] = useState<string>(EVENT_COLORS[0]);
  const [quickTags, setQuickTags] = useState<string[]>([]);
  const [quickLoading, setQuickLoading] = useState(false);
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
  const [editingUsername, setEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [savingUsername, setSavingUsername] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>('idle');
  const [usernameError, setUsernameError] = useState('');
  const usernameCheckRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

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

  const ids = {
    widgets: useId(),
    layouts: useId(),
    progress: useId(),
    quickAddTitle: useId(),
    endDate: useId(),
    profileTitle: useId(),
    usernameHint: useId(),
    changelogTitle: useId(),
    signOutTitle: useId(),
    signOutDesc: useId(),
  };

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

  useEffect(() => { if (user?.id) loadTags(user.id); }, [user?.id, loadTags]);

  useEffect(() => {
    if (!user) { setIsAdmin(false); return; }
    checkIsAdmin().then(setIsAdmin).catch(() => setIsAdmin(false));
  }, [user]);

  const closeQuickAdd = () => {
    setShowQuickAdd(false);
    setQuickTitle('');
    setQuickDesc('');
    setQuickEndDate('');
    setQuickColor(EVENT_COLORS[0]);
    setQuickTags([]);
  };

  const handleQuickAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title || !user?.id) return;
    setQuickLoading(true);
    try {
      await addEvent(user.id, title, today, quickEndDate || today, quickColor, quickDesc.trim(), quickTags);
      closeQuickAdd();
    } catch {
      // Keep the popover open with the user's input so they can retry.
      useUIStore.getState().pushError('Could not add task. Try again.');
    } finally {
      setQuickLoading(false);
    }
  };

  const displayName = profile?.username || user?.email?.split('@')[0] || 'User';
  const initial = displayName[0]?.toUpperCase() ?? '?';
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : null;
  // Debounced username availability check
  useEffect(() => {
    if (!editingUsername) return;
    const name = newUsername.trim();
    if (!name) { setUsernameStatus('idle'); return; }
    if (name === (profile?.username || displayName)) { setUsernameStatus('same'); setUsernameError(''); return; }
    // Shared rules (services/profiles): 3-20 chars, letters, numbers, underscores
    const invalid = validateUsername(name);
    if (invalid) {
      setUsernameStatus('invalid');
      setUsernameError(USERNAME_ERRORS[invalid]);
      return;
    }
    setUsernameStatus('checking');
    clearTimeout(usernameCheckRef.current);
    let cancelled = false;
    usernameCheckRef.current = setTimeout(async () => { // 800ms — rate-limit the availability check
      try {
        // Cast keeps the JS call as-is: user is set while the profile modal is open.
        const available = await checkUsernameAvailable(name, user?.id as string);
        if (cancelled) return;
        setUsernameStatus(available ? 'available' : 'taken');
        setUsernameError(available ? '' : 'Username already taken');
      } catch {
        if (cancelled) return;
        setUsernameStatus('error');
        setUsernameError('Could not check availability');
      }
    }, 800);
    return () => { cancelled = true; clearTimeout(usernameCheckRef.current); };
  }, [newUsername, editingUsername, profile?.username, displayName, user?.id]);

  const handleUsernameSubmit = async (e?: FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    const name = newUsername.trim();
    if (!name || !user?.id || usernameStatus !== 'available') return;
    setSavingUsername(true);
    try {
      await updateUsername(user.id, name);
      setEditingUsername(false);
      setUsernameStatus('idle');
    } catch (caught) {
      // Thrown value is untyped; Supabase/Postgres errors carry code and message.
      const err = caught as { code?: string; message?: string } | null | undefined;
      // Postgres unique violation — username was taken despite the availability check
      // (most likely caused by RLS hiding other users' rows during the check)
      if (err?.code === '23505' || err?.message?.includes('unique')) {
        setUsernameStatus('taken');
        setUsernameError('Username already taken');
      } else {
        setUsernameStatus('error');
        setUsernameError('Failed to save. Try again.');
      }
    } finally {
      setSavingUsername(false);
    }
  };

  const openUsernameEdit = () => {
    setNewUsername(profile?.username || displayName || '');
    setUsernameStatus('idle');
    setUsernameError('');
    setEditingUsername(true);
  };

  const cancelUsernameEdit = () => {
    setEditingUsername(false);
    setUsernameStatus('idle');
    setUsernameError('');
    setNewUsername('');
  };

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

  // Compute user menu popover position (above the user button)
  const getUserMenuPos = () => {
    if (!userBtnRef.current) return { bottom: 64, left: 12 };
    const rect = userBtnRef.current.getBoundingClientRect();
    return {
      bottom: window.innerHeight - rect.top + 8,
      left: sidebarOpen ? 12 : 68,
    };
  };

  const sectionToggleCls = `w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-surface-muted transition-colors ${FOCUS}`;
  const chevronCls = (open: boolean) => `w-3.5 h-3.5 text-fg-icon transition-transform duration-200 shrink-0 ${open ? 'rotate-90' : ''}`;

  return (
    <aside
      aria-label="Sidebar"
      className={`fixed top-0 left-0 h-full z-sidebar flex flex-col border-r transition-[width] duration-200 ease-out bg-gradient-to-b from-surface to-surface-well/70 dark:to-surface-well border-line/80 dark:border-line ${
        sidebarOpen ? 'w-60' : 'w-16'
      }`}
    >
      {/* ── Logo + Collapse toggle ── */}
      <div className="flex items-center justify-between px-4 h-14 shrink-0 border-b border-line">
        {sidebarOpen && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => { if (focusRunning) { setLeaveGuardPending('/'); } else { navigate('/'); } }} className={`flex items-center gap-2 group rounded ${FOCUS}`}>
              <div className="w-6 h-6 bg-accent-500 rounded flex items-center justify-center shrink-0 group-hover:bg-accent-400 transition-colors" aria-hidden="true">
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </div>
              <span className="text-base font-medium text-fg tracking-tight group-hover:text-accent-fg transition-colors">
                FlowDesk
              </span>
            </button>
            {isDemo && (
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-accent-500/10 text-accent-fg font-semibold border border-accent-500/20 leading-none">
                Demo
              </span>
            )}
          </div>
        )}
        <div className="flex items-center gap-1 ml-auto">
          {sidebarOpen && !isDemo && (
            <div className="relative group">
              <button
                type="button"
                onClick={toggleLayoutLocked}
                aria-label={layoutLocked ? 'Unlock widgets' : 'Lock widgets'}
                aria-pressed={layoutLocked}
                className={`p-1.5 rounded-lg ${PRESS} ${FOCUS} ${
                  layoutLocked
                    ? 'bg-accent-500/15 text-accent-fg'
                    : 'text-fg-icon hover:bg-surface-subtle hover:text-fg-icon-hover'
                }`}
              >
                <Icon d={layoutLocked
                  ? 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'
                  : 'M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z'}
                />
              </button>
              <div aria-hidden="true" className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-full mt-2 z-sticky opacity-0 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 transition-opacity duration-150">
                <div className="bg-tooltip text-white text-xs font-medium rounded-lg px-2.5 py-1.5 whitespace-nowrap shadow-lg">
                  {layoutLocked ? 'Unlock widgets' : 'Lock widgets in place'}
                  <div className="absolute left-1/2 -translate-x-1/2 -top-1 w-2 h-2 bg-tooltip rotate-45" />
                </div>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            aria-expanded={sidebarOpen}
            className={`p-1.5 rounded-lg hover:bg-surface-subtle text-fg-muted hover:text-fg ${PRESS} ${FOCUS}`}
          >
            <Icon d={sidebarOpen ? 'M11 19l-7-7 7-7m8 14l-7-7 7-7' : 'M13 5l7 7-7 7M5 5l7 7-7 7'} />
          </button>
        </div>
      </div>

      {/* ── Quick-Add Task ── */}
      {!isDemo && (
        <div className="px-3 py-2 border-b border-line-subtle shrink-0">
          <button
            type="button"
            ref={addTaskBtnRef}
            onClick={() => setShowQuickAdd(true)}
            title={!sidebarOpen ? 'Add task' : undefined}
            aria-label={!sidebarOpen ? 'Add task' : undefined}
            aria-haspopup="dialog"
            aria-expanded={showQuickAdd}
            className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border border-accent-200 dark:border-accent-500/25 text-accent-fg bg-accent-500/5 hover:bg-accent-500/10 hover:border-accent-400 dark:hover:border-accent-400 transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS} ${!sidebarOpen ? 'justify-center' : ''}`}
          >
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            {sidebarOpen && <span>Add task</span>}
          </button>
        </div>
      )}

      {/* ── Quick-Add Popover ── */}
      {!isDemo && showQuickAdd && createPortal(
        <div className="fixed inset-0 z-popover" onClick={closeQuickAdd}>
          <div
            role="dialog"
            aria-labelledby={ids.quickAddTitle}
            className="absolute bg-surface rounded-2xl shadow-2xl border border-line w-72 overflow-hidden max-h-[calc(100vh-16px)] overflow-y-auto"
            style={{
              left: sidebarOpen ? 244 : 68,
              // Clamp so the form never starts above the viewport on short screens.
              top: Math.max(8, Math.min(
                addTaskBtnRef.current ? addTaskBtnRef.current.getBoundingClientRect().top : 300,
                window.innerHeight - 380
              )),
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600" aria-hidden="true" />
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 id={ids.quickAddTitle} className="text-sm font-semibold text-fg">New Task</h4>
                <IconButton size="sm" label="Close" onClick={closeQuickAdd}>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </IconButton>
              </div>
              <form onSubmit={handleQuickAdd} className="space-y-3">
                <Input
                  label="Task title" hideLabel
                  autoFocus type="text" value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  placeholder="Task title…"
                />
                <Textarea
                  label="Description (optional)" hideLabel
                  value={quickDesc} onChange={(e) => setQuickDesc(e.target.value)}
                  placeholder="Description (optional)…" rows={2}
                />
                <TagSelector selected={quickTags} onChange={setQuickTags} tags={tags} onCreateTag={(name) => addTag(user!.id, name)} />
                <div>
                  <label htmlFor={ids.endDate} className="block text-xs text-fg-subtle mb-1 font-medium">End date (optional)</label>
                  {/* Label stays native: its colour (fg-icon) differs from Input's label. */}
                  <Input
                    id={ids.endDate} size="sm"
                    type="date" value={quickEndDate} min={today}
                    onChange={(e) => setQuickEndDate(e.target.value)}
                  />
                </div>
                <div className="flex gap-1.5 items-center" role="group" aria-label="Task color">
                  {EVENT_COLORS.map((c) => (
                    <button key={c} type="button" onClick={() => setQuickColor(c)}
                      aria-label={`Color ${c}`}
                      aria-pressed={quickColor === c}
                      className={`w-5 h-5 rounded-full transition-transform hover:scale-110 shrink-0 ${FOCUS}`}
                      style={{ backgroundColor: c, outline: quickColor === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
                    />
                  ))}
                  <HexPickerBtn color={quickColor} onChange={setQuickColor} size="sm" presets={EVENT_COLORS} />
                </div>
                <div className="flex gap-2 pt-1">
                  <Button type="submit" className="flex-1" disabled={quickLoading || !quickTitle.trim()}>
                    {quickLoading ? '…' : '+ Add'}
                  </Button>
                  <button type="button" onClick={closeQuickAdd}
                    className={`px-4 py-2.5 bg-surface-subtle text-fg-control text-sm font-medium rounded-xl hover:bg-surface-strong ${PRESS} ${FOCUS}`}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ── Scrollable middle ── */}
      <div className="flex-1 overflow-y-auto py-2 px-3 space-y-1 min-h-0">

        {/* Widgets section */}
        <div>
          <button
            type="button"
            onClick={() => setWidgetsOpen(!widgetsOpen)}
            title={!sidebarOpen ? 'Widgets' : undefined}
            aria-label={!sidebarOpen ? 'Widgets' : undefined}
            aria-expanded={sidebarOpen && widgetsOpen}
            aria-controls={ids.widgets}
            className={sectionToggleCls}
          >
            {sidebarOpen ? (
              <svg className={chevronCls(widgetsOpen)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-fg-icon shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
              </svg>
            )}
            {sidebarOpen && <span className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">Widgets</span>}
          </button>

          <Collapsible id={ids.widgets} open={sidebarOpen && widgetsOpen}>
            <div className="pt-0.5 space-y-0.5">
              {allWidgets.map((widget) => {
                const visible = visibleWidgetIds.includes(widget.id);
                const demoLocked = isDemo && widget.id !== 'music-1' && widget.id !== 'focus-1' && widget.id !== 'clock-1';
                return (
                  <button
                    key={widget.id}
                    type="button"
                    role={demoLocked ? undefined : 'switch'}
                    aria-checked={demoLocked ? undefined : visible}
                    aria-label={demoLocked ? `${widget.label} (sign up to unlock)` : widget.label}
                    onClick={() => {
                      if (demoLocked) { setShowDemoPrompt(true); return; }
                      if (widget.id === 'focus-1' && visible && focusRunning) { setWarnFocusHide(true); return; }
                      toggleWidget(widget.id);
                    }}
                    title={!sidebarOpen ? (demoLocked ? `${widget.label} (sign up to unlock)` : `${widget.label} (${visible ? 'visible' : 'hidden'})`) : undefined}
                    className={`group w-full flex items-center gap-2 px-2.5 py-1 rounded-md transition-colors text-xs font-medium hover:bg-surface-muted ${FOCUS} ${
                      demoLocked ? 'text-fg-subtle opacity-60'
                        : visible ? 'text-fg-label hover:text-fg dark:hover:text-fg-label'
                        : 'text-fg-subtle hover:text-fg-secondary'
                    }`}
                  >
                    <span className="shrink-0 group-hover:text-accent-fg transition-colors">
                      <Icon d={WIDGET_ICONS[widget.type] || ''} size={4} />
                    </span>
                    {sidebarOpen && (
                      <>
                        <span className="flex-1 min-w-0 truncate text-left">{widget.label}</span>
                        {demoLocked ? (
                          <svg className="w-3 h-3 shrink-0 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        ) : (
                          <svg className="w-3.5 h-3.5 shrink-0 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                            {visible ? (
                              <>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </>
                            ) : (
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                            )}
                          </svg>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </Collapsible>
        </div>

        {/* Saved Layouts section */}
        {!isDemo && (
          <div className="mt-1">
            <button
              type="button"
              onClick={() => setLayoutsOpen(!layoutsOpen)}
              title={!sidebarOpen ? 'Saved Layouts' : undefined}
              aria-label={!sidebarOpen ? 'Saved Layouts' : undefined}
              aria-expanded={sidebarOpen && layoutsOpen}
              aria-controls={ids.layouts}
              className={sectionToggleCls}
            >
              {sidebarOpen ? (
                <svg className={chevronCls(layoutsOpen)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-fg-icon shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              )}
              {sidebarOpen && (
                <span className="text-xs font-semibold uppercase tracking-wider text-fg-subtle flex-1 text-left">Saved Layouts</span>
              )}
            </button>

            <Collapsible id={ids.layouts} open={sidebarOpen && layoutsOpen}>
              <div className="pt-0.5 space-y-0.5">
                {savedLayouts.map((sl) => (
                  <div key={sl.id} className="group flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-surface-muted">
                    {editingId === sl.id ? (
                      <form className="flex-1 flex items-center gap-1 min-w-0" onSubmit={(e) => { e.preventDefault(); if (editingName.trim()) renameSavedLayout(sl.id, editingName.trim()); setEditingId(null); }}>
                        <input autoFocus value={editingName} onChange={(e) => setEditingName(e.target.value)}
                          aria-label="Layout name"
                          onBlur={() => { if (editingName.trim()) renameSavedLayout(sl.id, editingName.trim()); setEditingId(null); }}
                          onKeyDown={(e) => e.key === 'Escape' && setEditingId(null)}
                          className="flex-1 text-xs px-1.5 py-0.5 rounded border border-accent-400 bg-surface-raised text-fg outline-none min-w-0"
                        />
                      </form>
                    ) : (
                      <>
                        <button type="button" onClick={() => applySavedLayout(sl.id)} title={sl.name}
                          aria-label={!sidebarOpen ? sl.name : undefined}
                          aria-current={activeSavedLayoutId === sl.id ? 'true' : undefined}
                          className={`flex-1 flex items-center gap-1.5 text-left text-xs font-medium text-fg-secondary truncate min-w-0 rounded ${FOCUS}`}
                        >
                          {activeSavedLayoutId === sl.id && <span className="w-1.5 h-1.5 rounded-full bg-accent-500 shrink-0" aria-hidden="true" />}
                          <span className="truncate">{sidebarOpen ? sl.name : <Icon d="M4 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1v-2zM14 13a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1v-2z" />}</span>
                        </button>
                        {sidebarOpen && (
                          // Revealed on hover, and whenever keyboard focus is inside the row.
                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity shrink-0">
                            <button type="button" onClick={() => { setEditingId(sl.id); setEditingName(sl.name); }} className={`p-1 rounded hover:bg-surface-strong text-fg-icon hover:text-fg-icon-hover ${PRESS} ${FOCUS}`} title="Rename" aria-label="Rename layout">
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                            </button>
                            <button type="button" onClick={() => setConfirmDeleteId(sl.id)} className={`p-1 rounded hover:bg-danger-soft-hover text-fg-icon hover:text-danger ${PRESS} ${FOCUS}`} title="Delete" aria-label="Delete layout">
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}

                {sidebarOpen && (
                  showSaveInput ? (
                    <form className="flex items-center gap-1 px-2 py-1" onSubmit={(e) => { e.preventDefault(); if (savingName.trim()) { saveCurrentLayout(savingName.trim()); setSavingName(''); setShowSaveInput(false); } }}>
                      <input autoFocus value={savingName} onChange={(e) => setSavingName(e.target.value)}
                        aria-label="New layout name"
                        onBlur={() => { if (!savingName.trim()) setShowSaveInput(false); }}
                        onKeyDown={(e) => { if (e.key === 'Escape') { setShowSaveInput(false); setSavingName(''); } }}
                        placeholder="Layout name…"
                        className="flex-1 text-xs px-1.5 py-0.5 rounded border border-line-heavy bg-surface-raised text-fg placeholder-fg-placeholder outline-none focus:border-accent-400 min-w-0"
                      />
                      <button type="submit" disabled={!savingName.trim()} className={`px-1.5 py-0.5 text-xs rounded bg-accent-500 text-on-accent disabled:opacity-50 hover:bg-accent-600 transition-[background-color,transform] duration-150 ease-out enabled:active:scale-[0.97] shrink-0 ${FOCUS}`}>Save</button>
                    </form>
                  ) : (
                    <button type="button" onClick={() => setShowSaveInput(true)} className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-accent-fg hover:bg-accent-500/10 transition-colors ${FOCUS}`}>
                      <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                      Save current layout
                    </button>
                  )
                )}
              </div>
            </Collapsible>
          </div>
        )}

        {/* Progress block: placeholder with the same header height while it loads */}
        {!isDemo && !gamLoaded && (
          <div className="mt-2 border-t border-line-subtle pt-2" aria-hidden="true">
            <div className="flex items-center px-2 py-1.5">
              <SkeletonLine className="h-4 w-full" />
            </div>
            {sidebarOpen && progressOpen && <SkeletonBlock className="mt-0.5 h-14 rounded-xl" />}
          </div>
        )}
        {(isDemo || gamLoaded) && (
          <div className="mt-2 border-t border-line-subtle pt-2">
            <button
              type="button"
              onClick={() => isDemo ? setShowDemoPrompt(true) : (sidebarOpen ? setProgressOpen(!progressOpen) : setShowWeeklyRecap(true))}
              title={!sidebarOpen ? (isDemo ? 'Progress (sign up to unlock)' : `Level ${level} · ${xp.toLocaleString()} XP`) : undefined}
              aria-label={!sidebarOpen ? (isDemo ? 'Progress (sign up to unlock)' : `Level ${level}, ${xp.toLocaleString()} XP. Open weekly recap`) : undefined}
              aria-expanded={!isDemo && sidebarOpen ? progressOpen : undefined}
              aria-controls={!isDemo && sidebarOpen ? ids.progress : undefined}
              className={sectionToggleCls}
            >
              {sidebarOpen ? (
                <svg className={chevronCls(!isDemo && progressOpen)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-xp shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              )}
              {sidebarOpen && <span className="text-xs font-semibold uppercase tracking-wider text-fg-subtle flex-1 text-left">Progress</span>}
              {isDemo && sidebarOpen && (
                <svg className="w-3 h-3 text-fg-icon shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              )}
            </button>

            <Collapsible id={ids.progress} open={sidebarOpen && (isDemo || progressOpen)}>
              <div className="relative pt-2 pb-2 px-1 rounded-xl bg-surface-muted/70 dark:bg-surface-muted/30 mt-0.5">
                {/* Demo placeholder content */}
                <div className={`space-y-3 ${isDemo ? 'select-none pointer-events-none' : ''}`} aria-hidden={isDemo || undefined}>
                  <div className="w-full px-1">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <svg className="w-3 h-3 text-xp shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                        <span className="text-xs font-bold text-fg-label shrink-0">Level {isDemo ? 3 : level}</span>
                        <span className="text-xs text-fg-subtle truncate min-w-0">{isDemo ? getLevelTitle(3) : levelTitle}</span>
                      </div>
                      <span className="text-xs font-semibold text-accent-fg tabular-nums shrink-0">{(isDemo ? 240 : xp).toLocaleString()} XP</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-surface-subtle dark:bg-surface-subtle/80">
                      <div className="h-full rounded-full bg-gradient-to-r from-accent-400 to-accent-500 transition-[width] duration-200 ease-out"
                        style={{ width: isDemo ? '40%' : `${(xpInLevel / xpToNext) * 100}%`, boxShadow: `0 0 6px ${ACCENT_GLOW.strong}` }} />
                    </div>
                  </div>

                  {(isDemo || streak > 0 || todayTotal > 0) && (
                    <div className="flex flex-col gap-1 px-1 mt-3">
                      {(isDemo || streak > 0) && (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-fg-muted">
                            <svg className="w-3.5 h-3.5 text-accent-fg shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                            <span className="text-xs">Streak</span>
                          </div>
                          <span className="text-xs font-semibold text-fg-label tabular-nums">{isDemo ? '5 days' : `${streak} day${streak !== 1 ? 's' : ''}`}</span>
                        </div>
                      )}
                      {(isDemo || todayTotal > 0) && (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-fg-muted">
                            <svg className="w-3.5 h-3.5 text-accent-fg shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                            <span className="text-xs">Tasks done</span>
                          </div>
                          <span className="text-xs font-semibold text-fg-label tabular-nums">{isDemo ? '3/5' : `${todayDone}/${todayTotal}`}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {!isDemo && <DailyChallenges />}
                  {isDemo && (
                    <div className="px-1 mt-2 space-y-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">Daily Challenges</span>
                      {[
                        { label: 'Complete 3 tasks', xp: '+10 XP' },
                        { label: 'Finish a focus session', xp: '+15 XP' },
                        { label: 'Log in for 7 days', xp: '+10 XP' },
                      ].map((c, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className="w-3.5 h-3.5 rounded border border-line-strong shrink-0" />
                          <span className="text-xs text-fg-muted flex-1">{c.label}</span>
                          <span className="text-xs font-semibold text-accent-fg">{c.xp}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Lock overlay for demo */}
                {isDemo && (
                  <button
                    type="button"
                    className={`absolute inset-0 w-full z-raised rounded-xl cursor-pointer flex flex-col items-center justify-center gap-1.5 bg-overlay/30 dark:bg-overlay/50 backdrop-blur-[1px] ${FOCUS}`}
                    onClick={() => setShowDemoPrompt(true)}
                  >
                    <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center" aria-hidden="true">
                      <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                    <span className="text-xs font-medium text-white bg-scrim/60 px-2 py-0.5 rounded-full">Sign up to unlock</span>
                  </button>
                )}

                {!isDemo && (
                  <button
                    type="button"
                    onClick={() => setShowLeaderboard(true)}
                    aria-haspopup="dialog"
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-surface-chip dark:hover:bg-surface-chip/60 transition-colors ${FOCUS}`}
                  >
                    <div className="flex items-center gap-1.5 text-fg-muted">
                      <svg className="w-3.5 h-3.5 text-accent-fg shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                      </svg>
                      <span className="text-xs">Leaderboard</span>
                    </div>
                    <svg className="w-3 h-3 text-fg-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                )}
              </div>
            </Collapsible>
          </div>
        )}
      </div>


      {/* ── Bottom: User button (or demo actions) ── */}
      <div className="px-3 py-2 border-t border-line shrink-0 mt-1">
        {isDemo ? (
          <div className="space-y-0.5">
            <SidebarBtn
              icon={darkMode ? 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z' : 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z'}
              label={darkMode ? 'Light Mode' : 'Dark Mode'} collapsed={!sidebarOpen} onClick={toggleDarkMode}
            />
            <SidebarBtn icon="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              label="Exit Demo" collapsed={!sidebarOpen} onClick={() => { exitDemo(); navigate('/'); }}
            />
            <button type="button" onClick={() => navigate('/signup')} title={!sidebarOpen ? 'Sign up free' : undefined}
              aria-label={!sidebarOpen ? 'Sign up free' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold bg-accent-500 hover:bg-accent-600 text-on-accent ${PRESS} ${FOCUS} ${!sidebarOpen ? 'justify-center' : ''}`}
            >
              <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {sidebarOpen && <span>Sign up free</span>}
            </button>
          </div>
        ) : (
          <button
            type="button"
            ref={userBtnRef}
            onClick={() => { setShowUserMenu(!showUserMenu); setHelpOpen(false); }}
            title={!sidebarOpen ? displayName : undefined}
            aria-label={!sidebarOpen ? `Account menu, ${displayName}` : undefined}
            aria-haspopup="dialog"
            aria-expanded={showUserMenu}
            className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-surface-subtle transition-colors ${FOCUS}`}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center text-on-accent text-sm font-bold shrink-0" aria-hidden="true">
              {initial}
            </div>
            {sidebarOpen && (
              <>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium text-fg truncate">{displayName}</p>
                  {user?.email && <p className="text-xs text-fg-subtle truncate">{user.email}</p>}
                </div>
                <svg className={`w-4 h-4 text-fg-icon transition-transform duration-200 shrink-0 ${showUserMenu ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </>
            )}
          </button>
        )}
      </div>

      {/* ── User menu popover (portal) ── */}
      {!isDemo && showUserMenu && createPortal(
        <div className="fixed inset-0 z-popover" onClick={closeUserMenu}>
          <div
            role="dialog"
            aria-label="Account menu"
            className="absolute bg-surface rounded-2xl shadow-2xl border border-line overflow-hidden"
            style={{
              width: 256,
              ...getUserMenuPos(),
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* User header */}
            <div className="px-4 py-3 border-b border-line-subtle">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center text-on-accent text-sm font-bold shrink-0" aria-hidden="true">
                  {initial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-fg truncate">{displayName}</p>
                  <p className="text-xs text-fg-subtle truncate">{user?.email}</p>
                </div>
              </div>
            </div>

            {/* Menu items */}
            <div className="py-1.5 px-1.5 space-y-0.5">
              {/* Profile */}
              <MenuRow
                iconD="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                label="Profile"
                hasChevron
                haspopup="dialog"
                onClick={() => { closeUserMenu(); setShowProfile(true); }}
              />

              {/* Help with nested popover */}
              <div ref={helpBtnRef}>
                <MenuRow
                  iconD="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  label="Help"
                  hasChevron
                  isOpen={helpOpen}
                  expanded={helpOpen}
                  onClick={() => setHelpOpen(!helpOpen)}
                />
              </div>

              <div className="border-t border-line-subtle my-1" />

              {/* Dark mode + Install */}
              <MenuRow
                iconD={darkMode ? 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z' : 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z'}
                label={darkMode ? 'Light Mode' : 'Dark Mode'}
                onClick={toggleDarkMode}
              />
              <MenuRow
                iconD="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                label="Install App"
                onClick={() => { closeUserMenu(); if (canInstall) install(); else alert('Open browser menu → "Install FlowDesk" to install as an app.'); }}
              />
              <MenuRow
                iconD="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"
                label="Buy me a coffee"
                onClick={() => { closeUserMenu(); window.open('https://ko-fi.com/flowdesk', '_blank', 'noopener,noreferrer'); }}
              />

              <div className="border-t border-line-subtle my-1" />

              {/* Account */}
              <MenuRow
                iconD="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                label="Reset Layout"
                onClick={() => { closeUserMenu(); setConfirmReset(true); }}
              />
              {isAdmin && (
                <MenuRow
                  iconD="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  label="Admin"
                  onClick={() => { closeUserMenu(); navigate('/admin'); }}
                />
              )}

              <div className="border-t border-line-subtle my-1" />

              <MenuRow
                iconD="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                label="Sign Out"
                danger
                onClick={() => { closeUserMenu(); setSignOutConfirm(true); }}
              />
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ── Help nested popover (portal) ── */}
      {!isDemo && showUserMenu && helpOpen && createPortal(
        (() => {
          const rect = helpBtnRef.current?.getBoundingClientRect();
          if (!rect) return null;
          return (
            <div
              role="group"
              aria-label="Help"
              className="fixed z-menu bg-surface rounded-2xl shadow-2xl border border-line overflow-hidden py-1.5 px-1.5"
              style={{ width: 220, top: rect.top, left: rect.right + 8 }}
            >
              <MenuRow
                iconD="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"
                label="What's New"
                badge={`v${LATEST_RELEASE.version}`}
                haspopup="dialog"
                onClick={() => { closeUserMenu(); setShowChangelog(true); }}
              />
              <MenuRow
                iconD="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                label="FAQ"
                onClick={() => { closeUserMenu(); navigate('/faq'); }}
              />
              <MenuRow
                iconD="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                label="Terms & Policies"
                onClick={() => { closeUserMenu(); navigate('/terms'); }}
              />
              <MenuRow
                iconD="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                label="Send Feedback"
                haspopup="dialog"
                onClick={() => { closeUserMenu(); setShowFeedback(true); }}
              />
            </div>
          );
        })(),
        document.body
      )}

      {/* ── Profile modal (portal) ── */}
      {showProfile && createPortal(
        <div className="fixed inset-0 z-modal flex items-center justify-center p-4" onClick={closeProfile}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: DURATION.base, ease: EASE_OUT }}
            className="absolute inset-0 bg-overlay/50 backdrop-blur-sm"
            aria-hidden="true"
          />
          <motion.div
            ref={profilePanelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={ids.profileTitle}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0.15, duration: DURATION.base }}
            className="relative w-full max-w-sm bg-surface rounded-2xl shadow-xl border border-line flex flex-col overflow-hidden focus:outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-line-subtle shrink-0">
              <h3 id={ids.profileTitle} className="text-sm font-semibold text-fg">Profile</h3>
              <button
                type="button"
                onClick={closeProfile}
                aria-label="Close"
                className={`p-1.5 rounded-lg hover:bg-surface-subtle text-fg-icon hover:text-fg-control ${PRESS} ${FOCUS}`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="overflow-y-auto custom-scrollbar">
              {/* User info */}
              <div className="flex items-center gap-4 px-5 py-5 border-b border-line-subtle">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center text-on-accent text-lg font-bold shrink-0" aria-hidden="true">
                  {initial}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-fg truncate">{displayName}</p>
                  <p className="text-xs text-fg-subtle truncate">{user?.email}</p>
                  {memberSince && <p className="text-xs text-fg-subtle mt-0.5">Member since {memberSince}</p>}
                </div>
              </div>

              {/* Progress */}
              <div className="px-5 py-4 border-b border-line-subtle">
                <p className="text-xs font-bold uppercase tracking-wider text-fg-subtle mb-3">Progress</p>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <svg className="w-3.5 h-3.5 text-xp shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    <span className="text-sm font-semibold text-fg shrink-0">Level {level}</span>
                    <span className="text-xs text-fg-subtle truncate min-w-0">{levelTitle}</span>
                  </div>
                  <span className="text-sm font-semibold text-accent-fg tabular-nums shrink-0">{xp.toLocaleString()} XP</span>
                </div>
                <div className="h-1.5 rounded-full bg-surface-subtle mb-3">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-accent-400 to-accent-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${(xpInLevel / xpToNext) * 100}%` }}
                    transition={{ duration: DURATION.base, ease: 'easeOut' }}
                    style={{ boxShadow: `0 0 6px ${ACCENT_GLOW.soft}` }}
                  />
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-accent-fg shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span className="text-sm font-medium text-fg-secondary tabular-nums">{streak}d streak</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-accent-fg shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-sm font-medium text-fg-secondary tabular-nums">{todayDone}/{todayTotal} tasks today</span>
                  </div>
                </div>
              </div>

              {/* Account */}
              <div className="px-5 py-4 border-b border-line-subtle space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-fg-subtle">Account</p>

                {/* Username */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-fg-muted">Username</span>
                    {!editingUsername && (
                      <button type="button" onClick={openUsernameEdit} className={`text-xs font-medium text-accent-fg hover:underline underline-offset-2 rounded transition-colors ${FOCUS}`}>
                        Change
                      </button>
                    )}
                  </div>
                  {editingUsername ? (
                    <motion.form
                      onSubmit={handleUsernameSubmit}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                      className="space-y-2"
                    >
                      <div className="relative">
                        <input
                          autoFocus value={newUsername}
                          aria-label="New username"
                          aria-describedby={ids.usernameHint}
                          aria-invalid={usernameStatus === 'taken' || usernameStatus === 'invalid' || undefined}
                          onChange={(e) => setNewUsername(e.target.value)}
                          placeholder="New username…"
                          className={`w-full px-3 py-2.5 bg-surface-raised text-fg border rounded-xl text-sm transition-[border-color,box-shadow] duration-150 ease-out focus:outline-none focus:ring-2 ${
                            usernameStatus === 'available' ? 'border-valid ring-valid/20'
                            : usernameStatus === 'taken' || usernameStatus === 'invalid' ? 'border-danger ring-danger/20'
                            : 'border-line-strong focus:border-accent-500 ring-accent-500/20'
                          }`}
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          {usernameStatus === 'checking' && <Spinner size="sm" tone="track" label="Checking availability" />}
                          {usernameStatus === 'available' && <svg className="w-4 h-4 text-valid" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <p id={ids.usernameHint} aria-live="polite" className={`text-xs min-w-0 ${usernameStatus === 'available' ? 'text-valid' : 'text-fg-icon'}`}>
                          {usernameError || (usernameStatus === 'available' ? 'Username available' : 'Letters, numbers, underscores')}
                        </p>
                        <div className="flex gap-2 shrink-0">
                          <button type="button" onClick={cancelUsernameEdit} className={`px-3 py-1.5 text-xs text-fg-subtle hover:text-fg-control rounded-lg transition-colors ${FOCUS}`}>Cancel</button>
                          <button
                            type="submit"
                            disabled={savingUsername || usernameStatus !== 'available'}
                            className={`px-3 py-1.5 bg-accent-500 text-on-accent text-xs font-medium rounded-lg disabled:opacity-50 transition-[background-color,transform] duration-150 ease-out enabled:active:scale-[0.97] ${FOCUS}`}
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </motion.form>
                  ) : (
                    <div className="px-3 py-2.5 bg-surface-hover-soft rounded-xl border border-line-soft dark:border-line-soft/50 flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-fg truncate min-w-0">@{profile?.username || displayName}</span>
                      <svg className="w-3.5 h-3.5 text-fg-icon shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    </div>
                  )}
                </div>

                {/* Member since + Tasks */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-surface-hover-soft rounded-xl border border-line-soft dark:border-line-soft/50">
                    <span className="text-xs font-bold uppercase tracking-wider text-fg-subtle block mb-0.5">Member Since</span>
                    <span className="text-sm font-medium text-fg-secondary">{memberSince || '—'}</span>
                  </div>
                  <div className="p-3 bg-surface-hover-soft rounded-xl border border-line-soft dark:border-line-soft/50">
                    <span className="text-xs font-bold uppercase tracking-wider text-fg-subtle block mb-0.5">Tasks Today</span>
                    <span className="text-sm font-medium text-fg-secondary tabular-nums">{todayDone} / {todayTotal}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>,
        document.body
      )}

      {/* ── Changelog right-side drawer (portal) ── */}
      {showChangelog && createPortal(
        <div className="fixed inset-0 z-popover flex justify-end" onClick={() => setShowChangelog(false)}>
          <div
            ref={changelogPanelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={ids.changelogTitle}
            tabIndex={-1}
            className="relative h-full w-full max-w-md bg-surface shadow-2xl border-l border-line flex flex-col focus:outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1 w-full bg-gradient-to-r from-accent-400 to-accent-600 shrink-0" aria-hidden="true" />
            <div className="flex items-center justify-between px-5 py-4 border-b border-line-subtle shrink-0">
              <div>
                <h2 id={ids.changelogTitle} className="text-sm font-bold text-fg">Changelog</h2>
                <p className="text-xs text-fg-subtle mt-0.5">Every update shipped to FlowDesk</p>
              </div>
              <IconButton label="Close" onClick={() => setShowChangelog(false)}>
                <CloseIcon />
              </IconButton>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <div className="relative">
                <div className="absolute left-[6px] top-2 bottom-0 w-px bg-line" aria-hidden="true" />
                <div className="space-y-0">
                  {RELEASES.map((release, idx) => (
                    <div key={release.version} className={`relative pl-7 pb-8 ${idx > 0 ? 'pt-8 mt-0 border-t border-line-subtle' : ''}`}>
                      <div aria-hidden="true" className={`absolute left-0 w-3 h-3 rounded-full bg-accent-500 ring-4 ring-surface ${idx > 0 ? 'top-[33px]' : 'top-1'}`} />
                      <div className="flex flex-wrap items-baseline gap-2 mb-0.5">
                        <span className="text-sm font-bold text-fg">v{release.version}</span>
                        <span className="px-1.5 py-0.5 rounded-full text-xs font-semibold bg-accent-500/10 text-accent-fg border border-accent-500/20">{release.label}</span>
                      </div>
                      <p className="text-xs text-fg-subtle mb-2">{release.date}</p>
                      <p className="text-xs text-fg-muted mb-4 leading-relaxed">{release.description}</p>
                      <div className="space-y-4">
                        {release.sections.map((section) => (
                          <div key={section.title}>
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold border mb-2 ${COLOR_MAP[section.color]}`}>
                              <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT_MAP[section.color]}`} />
                              {section.title}
                            </span>
                            <ul className="space-y-1.5 pl-0.5">
                              {section.items.map((item, i) => (
                                <li key={i} className="flex items-start gap-2 text-xs text-fg-body">
                                  <svg className="w-3 h-3 mt-0.5 shrink-0 text-accent-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                  </svg>
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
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
      {/* ── Sign out confirmation modal ── */}
      {signOutConfirm && createPortal(
        <div className="fixed inset-0 z-dialog flex items-center justify-center p-4" onClick={() => setSignOutConfirm(false)}>
          <div className="absolute inset-0 bg-scrim/40 backdrop-blur-sm" aria-hidden="true" />
          <motion.div
            ref={signOutPanelRef}
            role="alertdialog"
            aria-modal="true"
            tabIndex={-1}
            aria-labelledby={ids.signOutTitle}
            aria-describedby={ids.signOutDesc}
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', bounce: 0.15, duration: DURATION.base }}
            className="relative bg-surface rounded-2xl shadow-xl w-full max-w-xs border border-line p-6 focus:outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-surface-subtle flex items-center justify-center shrink-0" aria-hidden="true">
                <svg className="w-5 h-5 text-fg-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </div>
              <div>
                <h3 id={ids.signOutTitle} className="text-sm font-bold text-fg">Sign out?</h3>
                <p id={ids.signOutDesc} className="text-xs text-fg-muted mt-0.5 leading-relaxed">
                  You'll need to sign back in to access your dashboard and progress.
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="secondary" size="md" className="flex-1" onClick={() => setSignOutConfirm(false)}>
                Cancel
              </Button>
              <button
                type="button"
                onClick={() => { setSignOutConfirm(false); signOut(); navigate('/'); }}
                className={`flex-1 py-2 rounded-xl bg-inverse hover:bg-inverse-hover text-on-inverse text-sm font-semibold ${PRESS} ${FOCUS} focus-visible:ring-offset-2 focus-visible:ring-offset-surface`}
              >
                Sign out
              </button>
            </div>
          </motion.div>
        </div>,
        document.body
      )}
    </aside>
  );
}
