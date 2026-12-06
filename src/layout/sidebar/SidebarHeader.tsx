import { PRESS } from './constants';
import { FOCUS_RING } from '../../components/ui/focus';
import { Icon } from './SidebarPrimitives';

interface SidebarHeaderProps {
  sidebarOpen: boolean;
  isDemo: boolean;
  layoutLocked: boolean;
  onLogoClick: () => void;
  onToggleLayoutLocked: () => void;
  onToggleSidebar: () => void;
}

// Logo + layout lock + collapse toggle.
export default function SidebarHeader({ sidebarOpen, isDemo, layoutLocked, onLogoClick, onToggleLayoutLocked, onToggleSidebar }: SidebarHeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 h-14 shrink-0 border-b border-line">
      {sidebarOpen && (
        <div className="flex items-center gap-2">
          <button type="button" onClick={onLogoClick} className={`flex items-center gap-2 group rounded ${FOCUS_RING}`}>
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
              onClick={onToggleLayoutLocked}
              aria-label={layoutLocked ? 'Unlock widgets' : 'Lock widgets'}
              aria-pressed={layoutLocked}
              className={`p-1.5 rounded-lg ${PRESS} ${FOCUS_RING} ${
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
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-expanded={sidebarOpen}
          className={`p-1.5 rounded-lg hover:bg-surface-subtle text-fg-muted hover:text-fg ${PRESS} ${FOCUS_RING}`}
        >
          <Icon d={sidebarOpen ? 'M11 19l-7-7 7-7m8 14l-7-7 7-7' : 'M13 5l7 7-7 7M5 5l7 7-7 7'} />
        </button>
      </div>
    </div>
  );
}
