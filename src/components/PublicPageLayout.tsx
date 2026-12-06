import { Fragment, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FOCUS_RING_OFFSET_APP as FOCUS_RING } from './ui/focus';
import { CONTAINER, GUTTER } from './ui/layout';

// Shared shell for the static public pages (Terms, Privacy, FAQ, Changelog).


const BACK_CLASS =
  'inline-flex items-center gap-2 text-sm text-accent-fg hover:underline underline-offset-2 mb-8 rounded-md ' +
  'transition-[color,transform] duration-150 ease-out active:scale-[0.97] ' + FOCUS_RING;

const FOOTER_LINK = 'rounded-sm hover:text-accent-fg transition-colors ' + FOCUS_RING;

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
interface BackButtonProps {
  to?: string;
  children?: ReactNode;
}

export function BackButton({ to, children = 'Back' }: BackButtonProps) {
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
      <p className="mt-6 text-xs font-medium text-fg-ghost uppercase tracking-[0.2em]">
        © 2026 FlowDesk · Built for focus
      </p>
    </footer>
  );
}

interface PublicPageLayoutProps {
  children: ReactNode;
}

export default function PublicPageLayout({ children }: PublicPageLayoutProps) {
  return (
    <div className="min-h-screen bg-app text-fg-soft transition-colors">
      <div className={`${CONTAINER.prose} ${GUTTER} py-16`}>
        {children}
        <PublicFooter />
      </div>
    </div>
  );
}
