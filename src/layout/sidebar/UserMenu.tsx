import type { AriaAttributes, RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { LATEST_RELEASE } from '../../data/changelog';
import { FOCUS_RING } from '../../components/ui/focus';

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
      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${FOCUS_RING} ${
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

interface UserMenuPopoverProps {
  anchorRef: RefObject<HTMLButtonElement>;
  helpBtnRef: RefObject<HTMLDivElement>;
  sidebarOpen: boolean;
  displayName: string;
  initial: string;
  email: string | undefined;
  darkMode: boolean;
  isAdmin: boolean;
  canInstall: boolean;
  install: () => void;
  helpOpen: boolean;
  onToggleHelp: () => void;
  onClose: () => void;
  onToggleDarkMode: () => void;
  onOpenProfile: () => void;
  onResetLayout: () => void;
  onSignOut: () => void;
}

// Account menu popover, anchored above the user button (portal).
export function UserMenuPopover({
  anchorRef, helpBtnRef, sidebarOpen, displayName, initial, email, darkMode, isAdmin, canInstall, install,
  helpOpen, onToggleHelp, onClose, onToggleDarkMode, onOpenProfile, onResetLayout, onSignOut,
}: UserMenuPopoverProps) {
  const navigate = useNavigate();

  // Compute user menu popover position (above the user button)
  const getUserMenuPos = () => {
    if (!anchorRef.current) return { bottom: 64, left: 12 };
    const rect = anchorRef.current.getBoundingClientRect();
    return {
      bottom: window.innerHeight - rect.top + 8,
      left: sidebarOpen ? 12 : 68,
    };
  };

  return createPortal(
    <div className="fixed inset-0 z-popover" onClick={onClose}>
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
              <p className="text-xs text-fg-subtle truncate">{email}</p>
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
            onClick={() => { onClose(); onOpenProfile(); }}
          />

          {/* Help with nested popover */}
          <div ref={helpBtnRef}>
            <MenuRow
              iconD="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              label="Help"
              hasChevron
              isOpen={helpOpen}
              expanded={helpOpen}
              onClick={onToggleHelp}
            />
          </div>

          <div className="border-t border-line-subtle my-1" />

          {/* Dark mode + Install */}
          <MenuRow
            iconD={darkMode ? 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z' : 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z'}
            label={darkMode ? 'Light Mode' : 'Dark Mode'}
            onClick={onToggleDarkMode}
          />
          <MenuRow
            iconD="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            label="Install App"
            onClick={() => { onClose(); if (canInstall) install(); else alert('Open browser menu → "Install FlowDesk" to install as an app.'); }}
          />
          <MenuRow
            iconD="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"
            label="Buy me a coffee"
            onClick={() => { onClose(); window.open('https://ko-fi.com/flowdesk', '_blank', 'noopener,noreferrer'); }}
          />

          <div className="border-t border-line-subtle my-1" />

          {/* Account */}
          <MenuRow
            iconD="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            label="Reset Layout"
            onClick={() => { onClose(); onResetLayout(); }}
          />
          {isAdmin && (
            <MenuRow
              iconD="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              label="Admin"
              onClick={() => { onClose(); navigate('/admin'); }}
            />
          )}

          <div className="border-t border-line-subtle my-1" />

          <MenuRow
            iconD="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            label="Sign Out"
            danger
            onClick={() => { onClose(); onSignOut(); }}
          />
        </div>
      </div>
    </div>,
    document.body
  );
}

interface HelpPopoverProps {
  anchorRef: RefObject<HTMLDivElement>;
  onClose: () => void;
  onOpenChangelog: () => void;
  onOpenFeedback: () => void;
}

// Help submenu, nested to the right of the Help row (portal).
export function HelpPopover({ anchorRef, onClose, onOpenChangelog, onOpenFeedback }: HelpPopoverProps) {
  const navigate = useNavigate();

  return createPortal(
    (() => {
      const rect = anchorRef.current?.getBoundingClientRect();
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
            onClick={() => { onClose(); onOpenChangelog(); }}
          />
          <MenuRow
            iconD="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            label="FAQ"
            onClick={() => { onClose(); navigate('/faq'); }}
          />
          <MenuRow
            iconD="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            label="Terms & Policies"
            onClick={() => { onClose(); navigate('/terms'); }}
          />
          <MenuRow
            iconD="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
            label="Send Feedback"
            haspopup="dialog"
            onClick={() => { onClose(); onOpenFeedback(); }}
          />
        </div>
      );
    })(),
    document.body
  );
}
