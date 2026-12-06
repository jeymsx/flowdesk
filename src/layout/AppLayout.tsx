import { useEffect, useId, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShallow } from 'zustand/react/shallow';
import Sidebar from './sidebar';
import MobileNav from './MobileNav';
import MobileWidgetsSheet from './MobileWidgetsSheet';
import MobileProfileSheet from './MobileProfileSheet';
import MobileCalendarView from '../features/calendar/MobileCalendarView';
import FocusTimerEngine from '../features/focus/FocusTimerEngine';
import FloatingTimer from '../features/focus/FloatingTimer';
import FloatingNote from '../features/notes/FloatingNote';
import WhatsNewModal from '../components/WhatsNewModal';
import { useUIStore } from '../store/uiStore';
import { useAuthStore } from '../store/authStore';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { LATEST_RELEASE } from '../data/changelog';
import { Modal, Button } from '../components/ui';
import { BELOW_MD } from '../components/ui/breakpoints';

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { sidebarOpen, setSidebarOpen, mobileTab, leaveGuardPending, setLeaveGuardPending } = useUIStore(
    useShallow((s) => ({
      sidebarOpen: s.sidebarOpen,
      setSidebarOpen: s.setSidebarOpen,
      mobileTab: s.mobileTab,
      leaveGuardPending: s.leaveGuardPending,
      setLeaveGuardPending: s.setLeaveGuardPending,
    }))
  );
  const isMobile = useMediaQuery(BELOW_MD);
  const navigate = useNavigate();
  const userId = useAuthStore((s) => s.user?.id);

  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const leaveTitleId = useId();
  const leaveDescId = useId();

  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline  = () => setIsOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online',  goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online',  goOnline);
    };
  }, []);

  useEffect(() => {
    if (isMobile) setSidebarOpen(false);
  }, [isMobile, setSidebarOpen]);

  useEffect(() => {
    if (!userId) {
      setShowWhatsNew(false);
      return;
    }

    const key = `flowdesk-seen-release:${userId}`;
    let seenVersion: string | null = null;
    try {
      seenVersion = localStorage.getItem(key);
    } catch {}

    setShowWhatsNew(seenVersion !== LATEST_RELEASE.version);
  }, [userId]);

  const dismissWhatsNew = () => {
    if (userId) {
      try {
        localStorage.setItem(`flowdesk-seen-release:${userId}`, LATEST_RELEASE.version);
      } catch {}
    }
    setShowWhatsNew(false);
  };

  const leaveModal = leaveGuardPending !== null && (
    <Modal
      onClose={() => setLeaveGuardPending(null)}
      closeOnOverlay={false}
      labelledBy={leaveTitleId}
      describedBy={leaveDescId}
      zIndex="z-dialog"
      className="max-w-[20rem] p-6"
    >
      <div className="flex items-start gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-warning-tile dark:bg-warning-tile/30 flex items-center justify-center shrink-0" aria-hidden="true">
          <svg className="w-5 h-5 text-warning-fg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <div>
          <h3 id={leaveTitleId} className="font-semibold text-fg text-sm">Leave page?</h3>
          <p id={leaveDescId} className="text-xs text-fg-muted mt-0.5">
            Your focus timer is running and will stop.
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="soft" size="md" className="flex-1" onClick={() => setLeaveGuardPending(null)}>
          Stay
        </Button>
        <Button variant="danger" size="md" className="flex-1" onClick={() => { navigate(leaveGuardPending); setLeaveGuardPending(null); }}>
          Leave
        </Button>
      </div>
    </Modal>
  );

  const offlineBanner = isOffline && (
    <div role="status" className="fixed top-0 inset-x-0 z-banner flex items-center justify-center gap-2 py-2 px-4 bg-offline-bg border-b border-warning-line pointer-events-none">
      <svg className="w-3.5 h-3.5 text-warning-icon shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636a9 9 0 010 12.728M15.536 8.464a5 5 0 010 7.072M3 3l18 18M10.584 10.587a2 2 0 002.828 2.83" />
      </svg>
      <span className="text-xs font-medium text-warning-fg-strong">You're offline — changes won't sync until you reconnect</span>
    </div>
  );

  if (isMobile) {
    return (
      <>
        <FocusTimerEngine />
        <FloatingTimer />
        <FloatingNote />
        {showWhatsNew && <WhatsNewModal onClose={dismissWhatsNew} />}
        {leaveModal}
        {offlineBanner}
        <div
          className={`${mobileTab === 'calendar' ? 'bg-surface' : 'bg-app'} text-fg-app overflow-hidden`}
          style={{
            height: '100dvh',
            paddingTop: 'env(safe-area-inset-top)',
          }}
        >
          <main
            className={mobileTab === 'calendar' ? 'flex flex-col overflow-hidden' : 'overflow-y-auto'}
            style={mobileTab === 'calendar' ? {
              height: 'calc(100dvh - env(safe-area-inset-top) - 64px - env(safe-area-inset-bottom))',
            } : {
              height: 'calc(100dvh - env(safe-area-inset-top))',
              paddingBottom: 'calc(88px + env(safe-area-inset-bottom))',
            }}
          >
            {mobileTab === 'calendar' ? <MobileCalendarView /> : children}
          </main>

          <MobileWidgetsSheet />
          <MobileProfileSheet />
          <MobileNav />
        </div>
      </>
    );
  }

  return (
    <>
      <FocusTimerEngine />
      <FloatingTimer />
      <FloatingNote />
      {showWhatsNew && <WhatsNewModal onClose={dismissWhatsNew} />}
      {leaveModal}
      {offlineBanner}
      <div className="min-h-screen bg-app text-fg-app transition-colors">
        <Sidebar />
        <main
          className={`min-h-screen transition-[margin-left] duration-200 ease-out ${
            sidebarOpen ? 'ml-60' : 'ml-16'
          }`}
        >
          {children}
        </main>
      </div>
    </>
  );
}
