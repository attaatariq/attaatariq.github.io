// Progressive Web App: service worker registration, update prompts,
// install prompt handling and online/offline notices.
import { ROOT, qsa, resolve } from './dom.js?v=2.0.11';
import { showToast } from './toast.js?v=2.0.11';

let deferredPrompt = null;
let reloading = false;

const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function setInstallVisible(visible) {
  qsa('[data-install]').forEach((btn) => { btn.hidden = !visible; });
}

function promptUpdate(reg) {
  showToast('Refresh to load the latest content.', {
    id: 'sw-update',
    title: 'A new version is available',
    duration: 0,
    actions: [
      { label: 'Later' },
      {
        label: 'Refresh',
        primary: true,
        onClick: () => {
          reloading = true;
          // A newer build may have replaced the worker that triggered this toast.
          (reg.waiting || reg.installing)?.postMessage({ type: 'ACTIVATE_UPDATE' });
          // Fallback in case controllerchange never fires (e.g. the worker was already active).
          setTimeout(() => window.location.reload(), 3000);
        }
      }
    ]
  });
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  try {
    const reg = await navigator.serviceWorker.register(resolve('sw.js'), { scope: ROOT.pathname, updateViaCache: 'none' });

    if (reg.waiting && navigator.serviceWorker.controller) promptUpdate(reg);

    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) promptUpdate(reg);
      });
    });

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloading) window.location.reload();
    });

    const check = () => navigator.onLine && reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && check());
    window.addEventListener('online', check);
    setInterval(check, 60 * 60 * 1000);
  } catch (err) {
    console.warn('Service worker registration failed:', err);
  }
}

function setupInstall() {
  // Do not call preventDefault() on beforeinstallprompt — that suppresses Chrome's
  // install banner and triggers a DevTools notice until prompt() is called.
  // Chromium can show its own install UI; we only surface a custom control on iOS.
  window.addEventListener('beforeinstallprompt', (event) => {
    deferredPrompt = event;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    setInstallVisible(false);
    showToast('You can now open this portfolio from your home screen or app list.', { title: 'App installed', tone: 'success' });
  });

  // iOS Safari has no install prompt API; offer instructions instead.
  if (isIOS() && !isStandalone()) setInstallVisible(true);

  document.addEventListener('click', async (event) => {
    if (!event.target.closest('[data-install]')) return;
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        deferredPrompt = null;
        if (outcome === 'accepted') setInstallVisible(false);
      } catch {
        deferredPrompt = null;
      }
    } else if (isIOS()) {
      showToast('Tap the Share button, then choose "Add to Home Screen".', { title: 'Install on iPhone or iPad', duration: 8000 });
    }
  });

  if (isStandalone()) setInstallVisible(false);
}

function setupConnectivity() {
  window.addEventListener('offline', () => {
    showToast('Previously visited pages remain available.', { id: 'net', title: 'You are offline', tone: 'warning', duration: 6000 });
  });
  window.addEventListener('online', () => {
    showToast('Connection restored.', { id: 'net', tone: 'success', duration: 3000 });
  });
}

export function initPWA(settings) {
  if (settings?.pwa?.enabled === false) return;
  setupInstall();
  setupConnectivity();
  if (document.readyState === 'complete') registerServiceWorker();
  else window.addEventListener('load', registerServiceWorker, { once: true });
}
