import { PRESS } from './constants';
import { FOCUS_RING } from '../../components/ui/focus';
import { Icon } from './SidebarPrimitives';
import type { RefObject } from 'react';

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
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${FOCUS_RING} ${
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

interface SidebarFooterProps {
  isDemo: boolean;
  sidebarOpen: boolean;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onExitDemo: () => void;
  onSignUp: () => void;
  userBtnRef: RefObject<HTMLButtonElement>;
  showUserMenu: boolean;
  onToggleUserMenu: () => void;
  displayName: string;
  initial: string;
  email: string | undefined;
}

// Bottom of the sidebar: account button, or demo actions in demo mode.
export default function SidebarFooter({
  isDemo, sidebarOpen, darkMode, onToggleDarkMode, onExitDemo, onSignUp,
  userBtnRef, showUserMenu, onToggleUserMenu, displayName, initial, email,
}: SidebarFooterProps) {
  return (
    <div className="px-3 py-2 border-t border-line shrink-0 mt-1">
      {isDemo ? (
        <div className="space-y-0.5">
          <SidebarBtn
            icon={darkMode ? 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z' : 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z'}
            label={darkMode ? 'Light Mode' : 'Dark Mode'} collapsed={!sidebarOpen} onClick={onToggleDarkMode}
          />
          <SidebarBtn icon="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            label="Exit Demo" collapsed={!sidebarOpen} onClick={onExitDemo}
          />
          <button type="button" onClick={onSignUp} title={!sidebarOpen ? 'Sign up free' : undefined}
            aria-label={!sidebarOpen ? 'Sign up free' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold bg-accent-500 hover:bg-accent-600 text-on-accent ${PRESS} ${FOCUS_RING} ${!sidebarOpen ? 'justify-center' : ''}`}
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
          onClick={onToggleUserMenu}
          title={!sidebarOpen ? displayName : undefined}
          aria-label={!sidebarOpen ? `Account menu, ${displayName}` : undefined}
          aria-haspopup="dialog"
          aria-expanded={showUserMenu}
          className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-surface-subtle transition-colors ${FOCUS_RING}`}
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center text-on-accent text-sm font-bold shrink-0" aria-hidden="true">
            {initial}
          </div>
          {sidebarOpen && (
            <>
              <div className="flex-1 text-left min-w-0">
                <p className="text-sm font-medium text-fg truncate">{displayName}</p>
                {email && <p className="text-xs text-fg-subtle truncate">{email}</p>}
              </div>
              <svg className={`w-4 h-4 text-fg-icon transition-transform duration-200 shrink-0 ${showUserMenu ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </>
          )}
        </button>
      )}
    </div>
  );
}
