// First-visit welcome dialog: split layout with cover portrait + hire-inspired pitch.
import { createDialog } from './dialog.js?v=2.0.10';
import { esc, html, resolve, qs } from './dom.js?v=2.0.10';
import { icon } from './icons.js?v=2.0.10';

const STORAGE_KEY = 'attaatariq:welcome-v1';

function markSeen() {
  try { localStorage.setItem(STORAGE_KEY, '1'); } catch { /* private mode */ }
}

function alreadySeen() {
  try { return localStorage.getItem(STORAGE_KEY) === '1'; } catch { return false; }
}

function markup(content) {
  const hire = content.hire || {};
  const profile = content.profile || {};
  const cover = resolve(profile.images?.portrait || 'assets/image/covers/image.jpg');
  const shape = resolve('assets/image/shape/shape-3.png');

  return html`
    <div class="welcome dialog__scroll">
      <div class="welcome__media" aria-hidden="true">
        <img class="welcome__photo" src="${esc(cover)}" alt="" width="720" height="900" decoding="async">
        <div class="welcome__veil"></div>
        <img class="welcome__shape" src="${esc(shape)}" alt="" width="180" height="180" decoding="async">
        <p class="welcome__badge"><span class="status-pill__dot" aria-hidden="true"></span>Available for collaboration</p>
      </div>
      <div class="welcome__copy">
        <span class="eyebrow">${esc(hire.eyebrow || 'Open to opportunities')}</span>
        <h2 id="welcome-title" class="welcome__title">Systems that ship. Partnerships that last.</h2>
        <p class="welcome__lead">I design, build and operate production software for government, enterprise and SaaS — from architecture and identity to CI/CD and live support.</p>
        <ul class="welcome__points">
          <li>8+ years shipping national-scale and multi-tenant platforms</li>
          <li>Shield of Honour for the Workers Welfare Fund MIS</li>
          <li>Based in Islamabad · open to international work</li>
        </ul>
        <div class="welcome__actions">
          <a class="btn btn--primary" href="${esc(resolve(hire.ctaPrimary?.href || '#contact'))}" data-welcome-cta>${esc(hire.ctaPrimary?.label || "Let's talk")}${icon('arrow-right', 'icon--arrow')}</a>
          <a class="btn btn--ghost" href="${esc(resolve('projects/'))}" data-welcome-cta>View projects</a>
        </div>
        <p class="welcome__foot">Prefer a quick intro? Reach me anytime on the contact page.</p>
      </div>
    </div>`;
}

/**
 * Opens the welcome dialog once per browser when enabled in settings.
 */
export function initWelcome(content, settings) {
  if (!settings?.features?.welcomePopup) return;
  if (alreadySeen()) return;
  if (document.body.dataset.page && document.body.dataset.page !== 'home') return;

  const dialog = createDialog({
    id: 'welcome-dialog',
    className: 'dialog--welcome',
    label: 'Welcome',
    onClose: markSeen
  });

  dialog.setContent(markup(content), { labelledBy: 'welcome-title' });

  const open = () => {
    if (alreadySeen() || dialog.isOpen) return;
    dialog.open(qs('main') || document.body);
  };

  // Defer so the page paints first; respect reduced-motion with a shorter delay only.
  requestAnimationFrame(() => setTimeout(open, 480));

  dialog.el.addEventListener('click', (event) => {
    const cta = event.target.closest('[data-welcome-cta]');
    if (!cta) return;
    markSeen();
    // Allow navigation; close modal without blocking the click.
    dialog.close();
  });
}
