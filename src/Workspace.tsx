import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import { useUIStore } from './store/uiStore';
import { useWidgetStore } from './store/widgetStore';
import { useProfileStore } from './store/profileStore';
import { useGamificationStore } from './store/gamificationStore';
import AppLayout from './layout/AppLayout';
import ProtectedRoute from './layout/ProtectedRoute';
import Dashboard from './components/Dashboard';
import UsernameModal from './components/UsernameModal';

// Route shells for the signed-in app and the demo. Loaded lazily from App.jsx.

export function DemoShell() {
  const enterDemo = useUIStore((s) => s.enterDemo);
  const exitDemo = useUIStore((s) => s.exitDemo);
  const setDemoLayout = useWidgetStore((s) => s.setDemoLayout);

  useEffect(() => {
    enterDemo();
    setDemoLayout();
    return () => exitDemo();
  }, [enterDemo, exitDemo, setDemoLayout]);

  return (
    <AppLayout>
      <Dashboard />
    </AppLayout>
  );
}

export function AppShell() {
  const user = useAuthStore((s) => s.user);
  const fetchProfile = useProfileStore((s) => s.fetchProfile);
  const profile = useProfileStore((s) => s.profile);
  const showUsernameModal = useUIStore((s) => s.showUsernameModal);
  const setShowUsernameModal = useUIStore((s) => s.setShowUsernameModal);
  const loadGamification = useGamificationStore((s) => s.load);
  const resetGamification = useGamificationStore((s) => s.reset);

  useEffect(() => {
    if (user) {
      fetchProfile(user.id);
      loadGamification(user.id);
    } else {
      resetGamification();
    }
  }, [user, fetchProfile, loadGamification, resetGamification]);

  // Show modal when profile is loaded and username is missing
  useEffect(() => {
    if (profile !== undefined && profile !== null && !profile.username) {
      setShowUsernameModal(true);
    }
    if (profile === null) {
      // no row at all — first time user
      setShowUsernameModal(true);
    }
  }, [profile, setShowUsernameModal]);

  return (
    <ProtectedRoute>
      <AppLayout>
        <Dashboard />
      </AppLayout>
      {showUsernameModal && <UsernameModal />}
    </ProtectedRoute>
  );
}
