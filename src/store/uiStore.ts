import { create } from 'zustand';

export type MobileTab = 'home' | 'calendar' | 'widgets' | 'profile';

export interface ErrorToast {
  id: number;
  message: string;
}

interface UIState {
  sidebarOpen: boolean;
  darkMode: boolean;
  layoutLocked: boolean;
  showUsernameModal: boolean;
  mobileTab: MobileTab;
  showMobileWidgets: boolean;
  showMobileProfile: boolean;

  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setMobileTab: (tab: MobileTab) => void;
  setShowMobileWidgets: (v: boolean) => void;
  setShowMobileProfile: (v: boolean) => void;
  toggleDarkMode: () => void;
  toggleLayoutLocked: () => void;
  setShowUsernameModal: (v: boolean) => void;

  focusRunning: boolean;
  setFocusRunning: (v: boolean) => void;

  musicActive: boolean;
  setMusicActive: (v: boolean) => void;

  /** Route the user tried to leave to while a focus session runs (confirm first). */
  leaveGuardPending: string | null;
  setLeaveGuardPending: (dest: string | null) => void;

  isDemo: boolean;
  enterDemo: () => void;
  exitDemo: () => void;

  errorToasts: ErrorToast[];
  pushError: (message: string) => void;
}

const getInitialDarkMode = (): boolean => {
  try {
    const stored = localStorage.getItem('flowdesk-dark-mode');
    if (stored !== null) return JSON.parse(stored);
  } catch {}
  return false;
};

const getInitialLocked = (): boolean => {
  try {
    const stored = localStorage.getItem('flowdesk-layout-locked');
    if (stored !== null) return JSON.parse(stored);
  } catch {}
  return false;
};

export const useUIStore = create<UIState>()((set) => ({
  sidebarOpen: true,
  darkMode: getInitialDarkMode(),
  layoutLocked: getInitialLocked(),
  showUsernameModal: false,
  mobileTab: 'home',
  showMobileWidgets: false,
  showMobileProfile: false,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setMobileTab: (tab) => set({ mobileTab: tab }),
  setShowMobileWidgets: (v) => set({ showMobileWidgets: v }),
  setShowMobileProfile: (v) => set({ showMobileProfile: v }),

  toggleDarkMode: () =>
    set((s) => {
      const next = !s.darkMode;
      try { localStorage.setItem('flowdesk-dark-mode', JSON.stringify(next)); } catch {}
      return { darkMode: next };
    }),

  toggleLayoutLocked: () =>
    set((s) => {
      const next = !s.layoutLocked;
      try { localStorage.setItem('flowdesk-layout-locked', JSON.stringify(next)); } catch {}
      return { layoutLocked: next };
    }),

  setShowUsernameModal: (v) => set({ showUsernameModal: v }),

  focusRunning: false,
  setFocusRunning: (v) => set({ focusRunning: v }),

  musicActive: false,
  setMusicActive: (v) => set({ musicActive: v }),

  leaveGuardPending: null,
  setLeaveGuardPending: (dest) => set({ leaveGuardPending: dest }),

  isDemo: false,
  enterDemo: () => set({ isDemo: true }),
  exitDemo: () => set({ isDemo: false }),

  errorToasts: [],
  pushError: (message) => {
    const id = Date.now() + Math.random();
    set((s) => ({ errorToasts: [...s.errorToasts, { id, message }] }));
    setTimeout(() => {
      set((s) => ({ errorToasts: s.errorToasts.filter((t) => t.id !== id) }));
    }, 3500);
  },
}));

/** Shows an error toast; for use outside React components and in event handlers. */
export const pushError = (message: string): void => useUIStore.getState().pushError(message);
