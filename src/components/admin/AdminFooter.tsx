import { Link } from 'react-router-dom';
import { FOCUS_RING } from '../ui/focus';

export default function AdminFooter() {
  return (
    <footer className="mt-20 pt-8 border-t border-line text-center">
      <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-semibold uppercase tracking-widest text-fg-subtle">
        <Link to="/" className={`hover:text-accent-fg rounded transition-colors ${FOCUS_RING}`}>Home</Link>
        <span aria-hidden="true">•</span>
        <Link to="/faq" className={`hover:text-accent-fg rounded transition-colors ${FOCUS_RING}`}>FAQ</Link>
        <span aria-hidden="true">•</span>
        <Link to="/changelog" className={`hover:text-accent-fg rounded transition-colors ${FOCUS_RING}`}>Changelog</Link>
        <span aria-hidden="true">•</span>
        <Link to="/terms" className={`hover:text-accent-fg rounded transition-colors ${FOCUS_RING}`}>Terms</Link>
        <span aria-hidden="true">•</span>
        <Link to="/privacy" className={`hover:text-accent-fg rounded transition-colors ${FOCUS_RING}`}>Privacy</Link>
      </nav>
      <p className="mt-6 text-xs font-medium text-fg-ghost uppercase tracking-[0.2em]">
        © 2026 FlowDesk · Built for focus
      </p>
    </footer>
  );
}
