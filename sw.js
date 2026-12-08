const VERSION = '2.0.10';
const NS = 'attaatariq';
const CACHE = { static: `${NS}:static:${VERSION}`, pages: `${NS}:pages:${VERSION}`, media: `${NS}:media:${VERSION}` };
const LEGACY_PREFIXES = ['attaa-preface:'];
const MEDIA_LIMIT = 120;
const NAV_TIMEOUT_MS = 4000;
const OFFLINE_URL = new URL('offline.html', self.registration.scope).href;

const PRECACHE = [
  './',
  'work/',
  'blog/',
  'offline.html',
  'manifest.json',
  'assets/css/base.css?v=2.0.10',
  'assets/css/colors.css?v=2.0.10',
  'assets/css/components.css?v=2.0.10',
  'assets/css/layout.css?v=2.0.10',
  'assets/css/motion.css?v=2.0.10',
  'assets/css/pages/blog.css?v=2.0.10',
  'assets/css/pages/projects.css?v=2.0.10',
  'assets/css/pages/system.css?v=2.0.10',
  'assets/css/sections.css?v=2.0.10',
  'assets/css/tokens.css?v=2.0.10',
  'assets/js/app.js?v=2.0.10',
  'assets/js/modules/blog.js?v=2.0.10',
  'assets/js/modules/contact.js?v=2.0.10',
  'assets/js/modules/data.js?v=2.0.10',
  'assets/js/modules/dialog.js?v=2.0.10',
  'assets/js/modules/dom.js?v=2.0.10',
  'assets/js/modules/gallery.js?v=2.0.10',
  'assets/js/modules/home.js?v=2.0.10',
  'assets/js/modules/icons.js?v=2.0.10',
  'assets/js/modules/inixio.js?v=2.0.10',
  'assets/js/modules/motion.js?v=2.0.10',
  'assets/js/modules/nav.js?v=2.0.10',
  'assets/js/modules/posts.js?v=2.0.10',
  'assets/js/modules/project-ui.js?v=2.0.10',
  'assets/js/modules/projects.js?v=2.0.10',
  'assets/js/modules/pwa.js?v=2.0.10',
  'assets/js/modules/toast.js?v=2.0.10',
  'assets/js/modules/version.js?v=2.0.10',
  'assets/js/modules/welcome.js?v=2.0.10',
  'assets/json/blog.json?v=2.0.10',
  'assets/json/content.json?v=2.0.10',
  'assets/json/images.json?v=2.0.10',
  'assets/json/projects.json?v=2.0.10',
  'assets/json/settings.json?v=2.0.10',
  'assets/json/version.json?v=2.0.10',
  'assets/fonts/jet-brains.woff2',
  'assets/fonts/kanit-300.woff2',
  'assets/fonts/kanit-400.woff2',
  'assets/fonts/kanit-500.woff2',
  'assets/fonts/kanit-600.woff2',
  'assets/fonts/kanit-700.woff2',
  'assets/fonts/teko-var.woff2',
  'assets/image/icons/favicon.svg',
  'assets/image/icons/favicon.ico',
  'assets/image/icons/logo-mark.svg',
  'assets/image/icons/apple-touch-icon.png',
  'assets/image/icons/icon-192.png',
  'assets/image/icons/icon-512.png',
  'assets/resume/Attaa-Tariq-Cv.pdf'
];

const PREFETCH_MEDIA = [
  'assets/image/covers/optimized/hero-526.webp',
  'assets/image/covers/optimized/about-800.webp',
  'assets/image/covers/optimized/image-roud-400.webp',
  'assets/image/covers/optimized/signature-480.webp',
  'assets/image/inixio/optimized/logo-640.webp',
  'assets/image/inixio/optimized/ceo-320.webp'
];

const scoped = (path) => new URL(path, self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const statics = await caches.open(CACHE.static);
    await statics.addAll(PRECACHE.map((p) => new Request(scoped(p), { cache: 'reload' })));
    const media = await caches.open(CACHE.media);
    await Promise.allSettled(PREFETCH_MEDIA.map((p) => media.add(new Request(scoped(p), { cache: 'reload' }))));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const current = new Set(Object.values(CACHE));
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => (key.startsWith(`${NS}:`) && !current.has(key)) || LEGACY_PREFIXES.some((p) => key.startsWith(p)))
      .map((key) => caches.delete(key)));
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting();
  if (event.data?.type === 'GET_VERSION') event.ports[0]?.postMessage({ version: VERSION });
});

async function trimCache(name, limit) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  if (keys.length > limit) await Promise.all(keys.slice(0, keys.length - limit).map((k) => cache.delete(k)));
}

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));
}

async function handleNavigation(event) {
  const { request } = event;
  const pages = await caches.open(CACHE.pages);
  try {
    const preload = event.preloadResponse ? await event.preloadResponse : null;
    const response = preload || await Promise.race([fetch(request), timeout(NAV_TIMEOUT_MS)]);
    // Redirected responses cannot be replayed for navigations, so never cache them.
    if (response.ok && response.type === 'basic' && !response.redirected) pages.put(request, response.clone());
    return response;
  } catch {
    const cached = await pages.match(request, { ignoreSearch: true })
      || await caches.match(request, { ignoreSearch: true })
      || await caches.match(request.url.replace(/index\.html$/, ''), { ignoreSearch: true });
    return cached || offlineResponse();
  }
}

// The offline page is served at whatever URL failed, so pin its relative links to the scope.
async function offlineResponse() {
  const cached = await caches.match(OFFLINE_URL);
  if (!cached) return Response.error();
  const html = (await cached.text()).replace('<head>', `<head><base href="${self.registration.scope}">`);
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

async function cacheFirst(request, cacheName, { limit } = {}) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && (response.type === 'basic' || response.type === 'cors')) {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
    if (limit) trimCache(cacheName, limit);
  }
  return response;
}

async function networkFirst(request, cacheName) {
  try {
    const response = await fetch(request);
    if (response.ok) (await caches.open(cacheName)).put(request, response.clone());
    return response;
  } catch {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    throw new Error('offline');
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(event));
    return;
  }

  if (url.searchParams.has('v')) {
    event.respondWith(cacheFirst(request, CACHE.static));
    return;
  }

  if (/\/assets\/(image|fonts)\//.test(url.pathname)) {
    event.respondWith(cacheFirst(request, CACHE.media, { limit: MEDIA_LIMIT }));
    return;
  }

  event.respondWith(networkFirst(request, CACHE.static));
});