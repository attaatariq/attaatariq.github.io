// Site chrome: header, mobile menu, footer, active-section tracking,
// scroll progress and back-to-top.
import { ROOT, esc, qs, qsa, resolve, sectionHref, externalAttrs } from './dom.js?v=2.0.16';
import { icon } from './icons.js?v=2.0.16';

function cvLink(profile, className, label = profile.cvLabel, { dual = false } = {}) {
  const labelHtml = dual
    ? `<span class="header-cv__full">${esc(label)}</span><span class="header-cv__short">CV</span>`
    : `<span>${esc(label)}</span>`;
  return `<a class="${className}" href="${esc(resolve(profile.cv))}" download="${esc(profile.cvFileName)}" data-cv>${icon('download', 'icon--download')}${labelHtml}</a>`;
}

export function renderHeader(content, page) {
  const header = qs('[data-component="header"]');
  if (!header) return;
  const { profile, nav } = content;

  const pageLabels = { projects: 'My Work', blog: 'My Blog' };
  const homeLink = `<a class="nav__link" href="${esc(ROOT.href)}" data-nav-home>Home</a>`;
  const sections = nav.sections.map((s) => `<a class="nav__link" href="${sectionHref(s.id, page)}" data-section-link="${s.id}">${esc(s.label)}</a>`).join('');
  const pages = nav.pages.map((p) => `<a class="nav__page${p.id === page ? ' is-current' : ''}" href="${esc(resolve(p.href))}"${p.id === page ? ' aria-current="page"' : ''}>${esc(pageLabels[p.id] || p.label)}${icon('arrow-up-right')}</a>`).join('');

  header.className = 'site-header';
  header.innerHTML = `
    <div class="container site-header__inner">
      <a class="brand" href="${ROOT.href}">
        <span class="brand__mark"><img src="${resolve('assets/image/icons/logo-mark.svg')}" alt="" width="28" height="28"></span>
        <span class="brand__text">
          <span class="brand__name">${esc(profile.name)}</span>
          <span class="brand__role">Software Engineer</span>
        </span>
      </a>
      <nav class="nav" aria-label="Primary">
        <div class="nav__sections">${homeLink}${sections}</div>
        <span class="nav__divider" aria-hidden="true"></span>
        ${pages}
      </nav>
      <div class="header-actions">
        ${cvLink(profile, 'btn btn--primary btn--sm header-cv', 'Download CV', { dual: true })}
        <button type="button" class="menu-toggle" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu">
          <span class="menu-toggle__bars" aria-hidden="true"><span></span><span></span><span></span></span>
        </button>
      </div>
    </div>`;

  const menu = document.createElement('div');
  menu.className = 'mobile-menu';
  menu.id = 'mobile-menu';
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-modal', 'true');
  menu.setAttribute('aria-label', 'Site menu');
  menu.inert = true;
  menu.innerHTML = `
    <p class="mobile-menu__label">Pages</p>
    <div class="mobile-menu__pages">
      ${nav.pages.map((p) => `<a class="mobile-menu__page" href="${esc(resolve(p.href))}"${p.id === page ? ' aria-current="page"' : ''}>${esc(pageLabels[p.id] || p.label)}${icon('arrow-up-right')}</a>`).join('')}
    </div>
    <p class="mobile-menu__label">On the home page</p>
    <div class="mobile-menu__list">
      ${nav.sections.map((s, i) => `<a class="mobile-menu__link" style="--i:${i}" href="${sectionHref(s.id, page)}" data-section-link="${s.id}"><small>0${i + 1}</small>${esc(s.label)}</a>`).join('')}
    </div>
    <div class="mobile-menu__footer">
      ${cvLink(profile, 'btn btn--primary btn--block')}
      <a class="btn btn--ghost btn--block" href="mailto:${esc(profile.email)}">${icon('mail')}<span>${esc(profile.email)}</span></a>
    </div>`;
  header.after(menu);

  setupMobileMenu(header, menu);
  setupScrollChrome(header);
  if (page === 'home') trackActiveSection(nav.sections.map((s) => s.id));
  else setHomeActive(false);
}

function setupMobileMenu(header, menu) {
  const toggle = qs('.menu-toggle', header);
  const outside = () => qsa('main, footer, .back-to-top');

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    outside().forEach((el) => { el.inert = open; });
    document.body.classList.toggle('is-locked', open);
    header.classList.remove('is-hidden');
    if (open) qs('a', menu)?.focus({ preventScroll: true });
  };

  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 1100px)').addEventListener('change', (e) => e.matches && setOpen(false));
}

function setupScrollChrome(header) {
  const progress = qs('.scroll-progress');
  const toTop = qs('.back-to-top');
  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, y / max) : 0;
    document.documentElement.style.setProperty('--progress', ratio.toFixed(4));
    header.classList.toggle('is-scrolled', y > 12);
    // Hide the header while reading downwards; reveal it on any upward scroll.
    const menuOpen = qs('.mobile-menu.is-open');
    const focusInHeader = header.contains(document.activeElement);
    header.classList.toggle('is-hidden', !menuOpen && !focusInHeader && y > 480 && y > lastY + 4);
    if (y < lastY - 4 || y < 480) header.classList.remove('is-hidden');
    toTop?.classList.toggle('is-visible', y > 900);
    lastY = y;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  update();

  toTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    qs('.brand')?.focus({ preventScroll: true });
  });
  if (progress) progress.setAttribute('aria-hidden', 'true');
}

function setHomeActive(on) {
  qsa('[data-nav-home]').forEach((a) => {
    a.classList.toggle('is-active', on);
    a.classList.toggle('is-current', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function trackActiveSection(ids) {
  const links = qsa('[data-section-link]');
  const visible = new Map();
  const setActive = (id) => {
    links.forEach((a) => {
      const on = a.dataset.sectionLink === id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    setHomeActive(!id);
  };

  const pickFromHash = () => {
    const hash = location.hash.replace(/^#/, '');
    return hash && ids.includes(hash) ? hash : null;
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
    let best = null;
    let bestRatio = 0;
    ids.forEach((id) => {
      const r = visible.get(id) || 0;
      if (r > bestRatio) { best = id; bestRatio = r; }
    });
    // Prefer an in-view section; otherwise Home (base URL / hero, no section hash).
    setActive(bestRatio > 0 ? best : null);
  }, { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.01, 0.25, 0.5, 1] });

  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) io.observe(el);
  });

  setActive(pickFromHash());
  window.addEventListener('hashchange', () => setActive(pickFromHash()));
}

export function renderFooter(content, page, version) {
  const footer = qs('[data-component="footer"]');
  if (!footer) return;
  const { profile, nav, socials, footer: f, inixioProfile } = content;
  const year = new Date().getFullYear();
  const github = socials.find((s) => s.id === 'github');
  const connectSocials = socials.filter((s) => s.id !== 'github');
  const exploreLabels = { projects: 'My Work', blog: 'My Blog' };
  const connectLabels = { x: 'Twitter / X' };
  const watermark = f.watermark || profile.shortName || profile.name;
  const [wmFirst, ...wmRest] = String(watermark).trim().split(/\s+/);
  const wmLast = wmRest.join(' ') || wmFirst;

  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="${ROOT.href}">
            <span class="brand__mark"><img src="${resolve('assets/image/icons/logo-mark.svg')}" alt="" width="28" height="28"></span>
            <span class="brand__text"><span class="brand__name">${esc(profile.name)}</span><span class="brand__role">${esc(profile.role)}</span></span>
          </a>
          <p class="footer-brand__headline">${esc(f.headline)}</p>
          <p class="footer-brand__tagline">${esc(f.tagline)}</p>
        </div>
        <div class="footer-col">
          <h2>Sections</h2>
          <ul role="list">${nav.sections.filter((s) => !['contact', 'services', 'education'].includes(s.id)).map((s) => `<li><a href="${sectionHref(s.id, page)}">${esc(s.label)}</a></li>`).join('')}</ul>
        </div>
        <div class="footer-col">
          <h2>Explore</h2>
          <ul role="list">
            ${nav.pages.map((p) => `<li><a href="${esc(resolve(p.href))}">${esc(exploreLabels[p.id] || p.label)}</a></li>`).join('')}
            ${github ? `<li><a href="${esc(github.url)}"${externalAttrs(github.url)}>${esc(github.label)}</a></li>` : ''}
            <li><a href="${esc(resolve(profile.cv))}" download="${esc(profile.cvFileName)}">Resume</a></li>
            <li><button type="button" class="install-btn" data-install hidden>Install app</button></li>
          </ul>
        </div>
        <div class="footer-col">
          <h2>Connect</h2>
          <ul role="list">
            ${connectSocials.map((s) => `<li><a href="${esc(s.url)}"${externalAttrs(s.url)}>${esc(connectLabels[s.id] || s.label)}</a></li>`).join('')}
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <p>© ${year} ${esc(f.copyright)}</p>
        <div class="footer-bottom__meta">
          <span class="footer-version" title="Site version">v${esc(version)}</span>
          <p class="inixio-credit">${esc(f.developedBy)} <button type="button" class="inixio-trigger" data-inixio aria-haspopup="dialog">${esc(inixioProfile.name)}</button></p>
        </div>
      </div>
    </div>
    <div class="footer-watermark" aria-hidden="true">
      <div class="footer-watermark__rail"></div>
      <div class="footer-watermark__stack">
        <span class="footer-watermark__line footer-watermark__line--fill">${esc(wmFirst)}</span>
        <span class="footer-watermark__line footer-watermark__line--stroke">${esc(wmLast)}</span>
      </div>
    </div>`;
}
