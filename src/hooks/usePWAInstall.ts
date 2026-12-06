import { useState, useEffect } from 'react';

// The install prompt event (Chromium only; not in TypeScript's DOM lib).
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

// Register at module scope so the event is captured even before React mounts
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let _setState: ((canInstall: boolean) => void) | null = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e as BeforeInstallPromptEvent;
  if (_setState) _setState(true);
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  if (_setState) _setState(false);
});

export function usePWAInstall() {
  const [canInstall, setCanInstall] = useState(!!deferredPrompt);

  useEffect(() => {
    _setState = setCanInstall;
    // Sync in case the event fired between module load and component mount
    if (deferredPrompt) setCanInstall(true);
    return () => { _setState = null; };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setCanInstall(false);
    }
    deferredPrompt = null;
  };

  return { canInstall, install };
}
