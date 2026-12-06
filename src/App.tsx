import { useEffect, useState, lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { useAuthStore } from './store/authStore';
import { useUIStore } from './store/uiStore';
import XPToastManager from './components/gamification/XPToast';
import MusicPlayer from './features/music/MusicPlayer';
import { checkIsAdmin } from './services/admin';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingScreen from './components/LoadingScreen';
import { APP_BG, TOAST } from './components/ui/colors';
import { LAYERS } from './components/ui/layers';

// Always mounted so screen readers pick up toasts added later (a live region
// that appears together with its content is often not announced).
function ErrorToastManager() {
  const errorToasts = useUIStore((s) => s.errorToasts);
  return (
    <div
      role="alert"
      aria-live="assertive"
      style={{
        position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
        zIndex: LAYERS.toast, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
        pointerEvents: 'none',
      }}
    >
      {errorToasts.map((t) => (
        <div key={t.id} className="fd-error-toast" style={{
          background: TOAST.errorBg, color: TOAST.text, borderRadius: 12,
          padding: '9px 18px', fontSize: 14, fontWeight: 600,
          boxShadow: TOAST.shadow, backdropFilter: 'blur(12px)',
          border: `1px solid ${TOAST.border}`,
          animation: 'fdToastIn 0.2s cubic-bezier(0.23, 1, 0.32, 1)',
          maxWidth: 'calc(100vw - 32px)', overflowWrap: 'anywhere', textAlign: 'center',
        }}>
          {t.message}
        </div>
      ))}
      {errorToasts.length > 0 && (
        <style>{`@keyframes fdToastIn { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } } @media (prefers-reduced-motion: reduce) { .fd-error-toast { animation: none !important; } }`}</style>
      )}
    </div>
  );
}

// Non-critical pages — code-split so authenticated dashboard users never
// download bundles they won't visit.
const LandingPage    = lazy(() => import('./components/LandingPage'));
const Login          = lazy(() => import('./components/Login'));
const Signup         = lazy(() => import('./components/Signup'));
const TermsPage      = lazy(() => import('./components/TermsPage'));
const PrivacyPage    = lazy(() => import('./components/PrivacyPage'));
const ChangelogPage  = lazy(() => import('./components/ChangelogPage'));
const AdminPage      = lazy(() => import('./components/AdminPage'));
const NotFoundPage   = lazy(() => import('./components/NotFoundPage'));
const FAQPage        = lazy(() => import('./components/FAQPage'));
// The dashboard (widgets, grid layout, stores) loads only on /app and /demo,
// so the landing page doesn't download it.
const AppShell       = lazy(() => import('./Workspace').then((m) => ({ default: m.AppShell })));
const DemoShell      = lazy(() => import('./Workspace').then((m) => ({ default: m.DemoShell })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function applyDarkMode(darkMode: boolean) {
  document.documentElement.classList.toggle('dark', darkMode);
  const themeColor = darkMode ? APP_BG.dark : APP_BG.light;
  document.querySelectorAll('meta[name="theme-color"]').forEach((el) => {
    el.setAttribute('content', themeColor);
  });
  document.documentElement.style.backgroundColor = themeColor;
}

// Syncs dark mode class to <html> globally for all routes
function DarkModeSync() {
  const darkMode = useUIStore((s) => s.darkMode);
  useEffect(() => { applyDarkMode(darkMode); }, [darkMode]);
  return null;
}

// Renders AdminPage for admins, NotFoundPage for everyone else.
// /admin is indistinguishable from any unknown URL to non-admins.
function AdminGate() {
  const [status, setStatus] = useState<boolean | null>(null); // null=loading, true=admin, false=not
  useEffect(() => {
    checkIsAdmin().then(setStatus).catch(() => setStatus(false));
  }, []);
  if (status === null) return <div className="min-h-screen bg-app" />;
  if (status) return <AdminPage />;
  return <NotFoundPage />;
}

// Root error boundary that clears its fallback when the route changes, so one
// broken page does not take over every other route.
function RoutedBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>;
}

export default function App() {
  const initialize = useAuthStore((s) => s.initialize);
  const cleanup = useAuthStore((s) => s.cleanup);

  useEffect(() => {
    initialize();
    return () => cleanup();
  }, [initialize, cleanup]);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <DarkModeSync />
        <ScrollToTop />
        <XPToastManager />
        <ErrorToastManager />
        <MusicPlayer />
        <RoutedBoundary>
          <Routes>
            <Route path="/" element={<Suspense fallback={<LoadingScreen />}><LandingPage /></Suspense>} />
            <Route path="/login" element={<Suspense fallback={<LoadingScreen />}><Login /></Suspense>} />
            <Route path="/signup" element={<Suspense fallback={<LoadingScreen />}><Signup /></Suspense>} />
            <Route path="/app" element={<Suspense fallback={<LoadingScreen />}><AppShell /></Suspense>} />
            <Route path="/demo" element={<Suspense fallback={<LoadingScreen />}><DemoShell /></Suspense>} />
            <Route path="/terms" element={<Suspense fallback={<LoadingScreen />}><TermsPage /></Suspense>} />
            <Route path="/privacy" element={<Suspense fallback={<LoadingScreen />}><PrivacyPage /></Suspense>} />
            <Route path="/changelog" element={<Suspense fallback={<LoadingScreen />}><ChangelogPage /></Suspense>} />
            <Route path="/faq" element={<Suspense fallback={<LoadingScreen />}><FAQPage /></Suspense>} />
            <Route path="/admin" element={<Suspense fallback={<LoadingScreen />}><AdminGate /></Suspense>} />
            <Route path="*" element={<Suspense fallback={<LoadingScreen />}><NotFoundPage /></Suspense>} />
          </Routes>
        </RoutedBoundary>
      </BrowserRouter>
    </MotionConfig>
  );
}
