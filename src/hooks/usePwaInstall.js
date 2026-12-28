import { useState, useEffect, useCallback, useRef } from 'react';

const UPDATE_CHECK_INTERVAL_MS = 60_000;

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  });
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [isOfflineReady, setIsOfflineReady] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  const waitingWorkerRef = useRef(null);
  const reloadingRef = useRef(false);
  const lastUpdateCheckRef = useRef(0);

  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowInstallModal(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    let registrationRef = null;
    let installingWorkerRef = null;
    let onUpdateFound = null;
    let onInstallingStateChange = null;
    let onControllerChange = null;
    let onVisibilityChange = null;

    if ('serviceWorker' in navigator) {
      onControllerChange = () => {
        if (reloadingRef.current) {
          window.location.reload();
        }
      };
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

      const markWaiting = (worker) => {
        if (!worker || !navigator.serviceWorker.controller) return;
        waitingWorkerRef.current = worker;
        setUpdateAvailable(true);
      };

      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          registrationRef = registration;
          setIsOfflineReady(true);

          if (registration.waiting) {
            markWaiting(registration.waiting);
          }

          onUpdateFound = () => {
            const installing = registration.installing;
            if (!installing) return;
            if (installingWorkerRef && onInstallingStateChange) {
              installingWorkerRef.removeEventListener('statechange', onInstallingStateChange);
            }
            installingWorkerRef = installing;
            onInstallingStateChange = () => {
              if (installing.state === 'installed') {
                markWaiting(installing);
              }
            };
            installing.addEventListener('statechange', onInstallingStateChange);
          };
          registration.addEventListener('updatefound', onUpdateFound);

          onVisibilityChange = () => {
            if (document.visibilityState !== 'visible') return;
            const now = Date.now();
            if (now - lastUpdateCheckRef.current < UPDATE_CHECK_INTERVAL_MS) return;
            lastUpdateCheckRef.current = now;
            registration.update().catch(() => {});
          };
          document.addEventListener('visibilitychange', onVisibilityChange);
        })
        .catch(() => setIsOfflineReady(false));
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (registrationRef && onUpdateFound) {
        registrationRef.removeEventListener('updatefound', onUpdateFound);
      }
      if (installingWorkerRef && onInstallingStateChange) {
        installingWorkerRef.removeEventListener('statechange', onInstallingStateChange);
      }
      if (onVisibilityChange) {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
      if ('serviceWorker' in navigator && onControllerChange) {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      }
    };
  }, []);

  const handleInstallClick = useCallback(async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setShowInstallModal(true);
    }
  }, [deferredPrompt]);

  const closeInstallModal = useCallback(() => setShowInstallModal(false), []);

  const applyUpdate = useCallback(() => {
    if (reloadingRef.current) return;
    reloadingRef.current = true;
    const waiting = waitingWorkerRef.current;
    if (waiting) {
      try {
        waiting.postMessage({ type: 'SKIP_WAITING' });
        window.setTimeout(() => {
          window.location.reload();
        }, 1500);
        return;
      } catch {
        // fallback below
      }
    }
    window.location.reload();
  }, []);

  const dismissUpdate = useCallback(() => {
    setUpdateAvailable(false);
  }, []);

  return {
    isInstalled,
    isOfflineReady,
    showInstallModal,
    handleInstallClick,
    closeInstallModal,
    updateAvailable,
    applyUpdate,
    dismissUpdate,
  };
}
