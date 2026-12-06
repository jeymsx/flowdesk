import { Link, useNavigate } from 'react-router-dom';
import { useUIStore } from '../../store/uiStore';
import LogoIcon from '../LogoIcon';
import { CONTAINER, GUTTER } from '../ui/layout';
import { FOCUS_RING, FOCUS_RING_OFFSET_CANVAS } from '../ui/focus';

export interface LandingHeaderProps {
  signedIn: boolean;
}

export default function LandingHeader({ signedIn }: LandingHeaderProps) {
  const navigate = useNavigate();
  const darkMode = useUIStore((s) => s.darkMode);
  const toggleDarkMode = useUIStore((s) => s.toggleDarkMode);

  return (
    <header className="border-b border-line-subtle/50 sticky top-0 bg-canvas/80 backdrop-blur-md z-nav" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className={`${CONTAINER.page} ${GUTTER} h-16 flex items-center justify-between`}>
        <Link to="/" className={`flex items-center gap-3 group rounded-md ${FOCUS_RING}`}>
          <div className="w-8 h-8 bg-accent-500 rounded-md flex items-center justify-center transition-transform group-hover:scale-105 shadow-sm">
            <LogoIcon className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-base font-medium text-fg tracking-tight">FlowDesk</span>
        </Link>

        <nav className="flex items-center gap-3">
          <Link to="/changelog" className={`hidden sm:block px-3 py-2 rounded-lg text-sm text-fg-muted hover:text-fg transition-colors ${FOCUS_RING}`}>
            Changelog
          </Link>
          <button
            type="button"
            onClick={toggleDarkMode}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`p-2 rounded-lg text-fg-subtle hover:text-fg-label hover:bg-surface-subtle transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING}`}
          >
            {darkMode ? (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
          {signedIn ? (
            <button
              type="button"
              onClick={() => navigate('/app')}
              className={`ml-1 px-5 py-2 text-sm font-medium text-on-accent bg-gradient-to-b from-accent-400 to-accent-500 hover:from-accent-500 hover:to-accent-600 rounded-lg shadow-sm transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING_OFFSET_CANVAS}`}
            >
              Open dashboard
            </button>
          ) : (
            <>
              <Link to="/login" className={`hidden sm:inline px-4 py-2 rounded-lg text-sm text-fg-body hover:text-fg dark:hover:text-fg-body transition-colors ${FOCUS_RING}`}>
                Sign in
              </Link>
              <Link to="/signup" className={`px-4 sm:px-5 py-1.5 sm:py-2 text-sm font-medium text-on-accent bg-gradient-to-b from-accent-400 to-accent-500 hover:from-accent-500 hover:to-accent-600 rounded-lg shadow-sm hover:shadow transition-[background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.97] ${FOCUS_RING_OFFSET_CANVAS}`}>
                Get started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
