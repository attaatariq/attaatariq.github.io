// Application entry point. Each page declares <body data-page="home|projects|blog">;
// the matching renderer is loaded on demand after the shared JSON content.
import { VERSION } from './modules/version.js?v=2.0.14';
import { loadAll } from './modules/data.js?v=2.0.14';
import { setImageManifest, installImageFallback, qs } from './modules/dom.js?v=2.0.14';
import { renderHeader, renderFooter } from './modules/nav.js?v=2.0.14';
import { observeReveals, initCounters, initParallax, initPointerEffects, initAmbientMotion } from './modules/motion.js?v=2.0.14';
import { initInixio } from './modules/inixio.js?v=2.0.14';
import { initCopyButtons } from './modules/contact.js?v=2.0.14';
import { initPWA } from './modules/pwa.js?v=2.0.14';
import { initWelcome } from './modules/welcome.js?v=2.0.14';

const PAGES = {
  home: { data: ['projects', 'blog'], load: () => import('./modules/home.js?v=2.0.14').then((m) => m.renderHome) },
  projects: { data: ['projects'], load: () => import('./modules/projects.js?v=2.0.14').then((m) => m.renderProjects) },
  blog: { data: ['blog'], load: () => import('./modules/blog.js?v=2.0.14').then((m) => m.renderBlog) }
};

function showLoadError(error) {
  console.error(error);
  const main = qs('main');
  if (!main) return;
  main.insertAdjacentHTML('afterbegin', `<div class="container" style="padding-top:calc(var(--header-h) + 3rem)">
    <div class="empty-state">
      <h2>Content could not be loaded</h2>
      <p>${navigator.onLine ? 'Something went wrong while loading this page. Please refresh to try again.' : 'You appear to be offline and this page has not been saved for offline use yet.'}</p>
      <div class="empty-state__actions"><button type="button" class="btn btn--primary" onclick="location.reload()">Refresh</button></div>
    </div>
  </div>`);
}

async function boot() {
  const page = document.body.dataset.page || 'home';
  const config = PAGES[page] || PAGES.home;
  installImageFallback();

  try {
    const [data, render] = await Promise.all([
      loadAll(['content', 'settings', 'images', ...config.data]),
      config.load()
    ]);
    setImageManifest(data.images);

    renderHeader(data.content, page);
    renderFooter(data.content, page, VERSION);
    render(data);

    document.body.classList.add('is-ready');
    observeReveals();
    initCounters(document, data.settings.motion?.counterDurationMs);
    initParallax();
    initPointerEffects();
    initAmbientMotion();
    initInixio(data.content.inixioProfile);
    initCopyButtons();
    if (page === 'home') initWelcome(data.content, data.settings);
    initPWA(data.settings);

    // Rendering happens after first paint, so honour an initial #section hash manually.
    if (page === 'home' && window.location.hash.length > 1) {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant', block: 'start' }));
    }
  } catch (error) {
    showLoadError(error);
    initPWA({ pwa: { enabled: true } });
  }
}

boot();
