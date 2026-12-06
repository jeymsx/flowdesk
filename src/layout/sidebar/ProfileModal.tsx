import { useId, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { ACCENT_GLOW } from '../../components/ui';
import { DURATION, EASE_OUT } from '../../components/ui/motion';
import { PRESS } from './constants';
import { FOCUS_RING } from '../../components/ui/focus';
import UsernameField from './UsernameField';
import type { UsernameEditState } from './useUsernameEdit';
import type { ProgressStats } from '../../hooks/useProgressStats';

interface ProfileModalProps {
  panelRef: RefObject<HTMLDivElement>;
  onClose: () => void;
  displayName: string;
  username: string;
  initial: string;
  email: string | undefined;
  memberSince: string | null;
  stats: ProgressStats;
  usernameEdit: UsernameEditState;
}

// Profile modal (portal): user info, progress, account details.
export default function ProfileModal({ panelRef, onClose, displayName, username, initial, email, memberSince, stats, usernameEdit }: ProfileModalProps) {
  const { xp, level, levelTitle, xpInLevel, xpToNext, streak, todayDone, todayTotal } = stats;
  const titleId = useId();

  return createPortal(
    <div className="fixed inset-0 z-modal flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: DURATION.base, ease: EASE_OUT }}
        className="absolute inset-0 bg-overlay/50 backdrop-blur-sm"
        aria-hidden="true"
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', bounce: 0.15, duration: DURATION.base }}
        className="relative w-full max-w-sm bg-surface rounded-2xl shadow-xl border border-line flex flex-col overflow-hidden focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-line-subtle shrink-0">
          <h3 id={titleId} className="text-sm font-semibold text-fg">Profile</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`p-1.5 rounded-lg hover:bg-surface-subtle text-fg-icon hover:text-fg-control ${PRESS} ${FOCUS_RING}`}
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
              <p className="text-xs text-fg-subtle truncate">{email}</p>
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
            <UsernameField usernameEdit={usernameEdit} username={username} />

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
  );
}
