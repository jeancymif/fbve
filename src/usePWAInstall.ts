import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __deferredPWAPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() => {
    return typeof window !== 'undefined' ? window.__deferredPWAPrompt ?? null : null;
  });
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);
  const [swReady, setSwReady] = useState(false);

  useEffect(() => {
    // Detect standalone mode (already installed)
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    // Detect if running inside an embedded iframe (browsers block native beforeinstallprompt inside iframes)
    try {
      setIsInIframe(window.self !== window.top);
    } catch {
      setIsInIframe(true);
    }

    // Detect iOS devices
    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));

    // Sync any prompt captured before React mounted
    if (window.__deferredPWAPrompt) {
      setDeferredPrompt(window.__deferredPWAPrompt);
    }

    const checkServiceWorker = async () => {
      if ('serviceWorker' in navigator) {
        try {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) {
            setSwReady(true);
          }
        } catch {
          // Ignore SW inspection failure in restricted frames
        }
      }
    };
    checkServiceWorker();

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__deferredPWAPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
    };

    const handleEarlyPromptReady = () => {
      if (window.__deferredPWAPrompt) {
        setDeferredPrompt(window.__deferredPWAPrompt);
      }
    };

    const handleAppInstalled = () => {
      window.__deferredPWAPrompt = null;
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    const handleSwRegistered = () => {
      setSwReady(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('bve-pwa-prompt-ready', handleEarlyPromptReady);
    window.addEventListener('bve-pwa-installed', handleAppInstalled);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('bve-sw-registered', handleSwRegistered);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('bve-pwa-prompt-ready', handleEarlyPromptReady);
      window.removeEventListener('bve-pwa-installed', handleAppInstalled);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('bve-sw-registered', handleSwRegistered);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    const promptTarget = deferredPrompt || window.__deferredPWAPrompt;
    if (!promptTarget) return false;

    await promptTarget.prompt();
    const { outcome } = await promptTarget.userChoice;
    if (outcome === 'accepted') {
      window.__deferredPWAPrompt = null;
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!(deferredPrompt || (typeof window !== 'undefined' && window.__deferredPWAPrompt)),
    isInstalled,
    isIOS,
    isInIframe,
    swReady,
    install,
    deferredPrompt: deferredPrompt || (typeof window !== 'undefined' ? window.__deferredPWAPrompt ?? null : null),
  };
}
