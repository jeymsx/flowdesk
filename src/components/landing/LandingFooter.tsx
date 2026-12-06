import { Link } from 'react-router-dom';
import { LATEST_RELEASE } from '../../data/changelog';
import LogoIcon from '../LogoIcon';
import { CONTAINER } from '../ui/layout';
import { FOCUS_NO_OFFSET } from './landingConstants';

export default function LandingFooter() {
  return (
    <footer className="border-t border-line-subtle py-8 px-6 bg-canvas mt-auto">
      <div className={`${CONTAINER.page} flex flex-col md:flex-row items-center justify-between gap-6`}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-fg-subtle">
            <LogoIcon className="w-4 h-4" />
            <span className="text-sm font-medium text-fg">FlowDesk</span>
          </div>
          <span className="text-surface-strong" aria-hidden="true">|</span>
          <Link to="/changelog" className={`rounded-sm text-xs text-fg-subtle hover:text-fg transition-colors font-medium ${FOCUS_NO_OFFSET}`}>
            v{LATEST_RELEASE.version}
          </Link>
        </div>
        <div className="flex flex-col items-center md:items-end gap-2">
          <nav className="flex items-center gap-8 text-xs text-fg-subtle">
            <Link to="/changelog" className={`rounded-sm hover:text-fg transition-colors ${FOCUS_NO_OFFSET}`}>Changelog</Link>
            <Link to="/faq" className={`rounded-sm hover:text-fg transition-colors ${FOCUS_NO_OFFSET}`}>FAQ</Link>
            <Link to="/terms" className={`rounded-sm hover:text-fg transition-colors ${FOCUS_NO_OFFSET}`}>Terms</Link>
            <Link to="/privacy" className={`rounded-sm hover:text-fg transition-colors ${FOCUS_NO_OFFSET}`}>Privacy</Link>
          </nav>
          <span className="text-xs text-fg-faint">© 2026 FlowDesk · Made by James with love <span aria-hidden="true">❤️</span></span>
        </div>
      </div>
    </footer>
  );
}
