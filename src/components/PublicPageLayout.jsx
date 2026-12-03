import { Fragment } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// Shared shell for the static public pages (Terms, Privacy, FAQ, Changelog).

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ' +
  'focus-visible:ring-offset-2 focus-visible:ring-offset-app';

const BACK_CLASS =
  'inline-flex items-center gap-2 text-sm text-accent-500 hover:text-accent-400 mb-8 rounded-md ' +
  'transition-[color,transform] duration-150 ease-out active:scale-[0.97] ' + FOCUS_RING;

const FOOTER_LINK = 'rounded-sm hover:text-accent-500 transition-colors ' + FOCUS_RING;

function BackArrow() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
    </svg>
  );
}

/**
 * Back control. With `to`, renders a Link to that route. Without it, goes back
 * in history when there is an in-app entry to return to, otherwise to "/"
 * (direct visits from a shared link would otherwise leave the site).
 */
export function BackButton({ to, children = 'Back' }) {
  const navigate = useNavigate();
  if (to) {
    return (
      <Link to={to} className={BACK_CLASS}>
        <BackArrow />
        {children}
      </Link>
    );
  }
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'));
  return (
    <button type="button" onClick={goBack} className={BACK_CLASS}>
      <BackArrow />
      {children}
    </button>
  );
}

const FOOTER_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/changelog', label: 'Changelog' },
  { to: '/faq', label: 'FAQ' },
  { to: '/terms', label: 'Terms' },
  { to: '/privacy', label: 'Privacy' },
];

export function PublicFooter() {
  return (
    <footer className="mt-20 pt-8 border-t border-line text-center">
      <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-semibold uppercase tracking-widest text-fg-subtle">
        {FOOTER_LINKS.map(({ to, label }, i) => (
          <Fragment key={to}>
            {i > 0 && <span aria-hidden="true">•</span>}
            <Link to={to} className={FOOTER_LINK}>{label}</Link>
          </Fragment>
        ))}
      </nav>
      <p className="mt-6 text-[10px] font-medium text-gray-300 dark:text-gray-700 uppercase tracking-[0.2em]">
        © 2026 FlowDesk · Built for focus
      </p>
    </footer>
  );
}

export default function PublicPageLayout({ children }) {
  return (
    <div className="min-h-screen bg-app text-fg-soft transition-colors">
      <div className="max-w-3xl mx-auto px-6 py-16">
        {children}
        <PublicFooter />
      </div>
    </div>
  );
}
