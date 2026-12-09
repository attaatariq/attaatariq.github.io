// Inixio Technologies company profile popup, populated from content.json → inixioProfile.
import { esc, img } from './dom.js?v=2.0.13';
import { icon } from './icons.js?v=2.0.13';
import { createDialog } from './dialog.js?v=2.0.13';

let dialog;

function markup(p) {
  const site = p.website.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const tel = p.phone.replace(/[^\d+]/g, '');
  return `
    <div class="dialog__scroll inixio">
      <header class="inixio__header">
        ${img(p.logo, { alt: `${p.name} logo`, className: 'inixio__logo', sizes: '240px', prefer: 640 })}
        <h2 id="inixio-title" class="visually-hidden">${esc(p.name)}</h2>
        <p class="inixio__intro">${esc(p.description)}</p>
      </header>
      <div class="inixio__body">
        <div class="inixio__founder">
          ${img(p.ceoImage, { alt: p.ceoImageAlt, className: 'inixio__avatar', sizes: '76px', prefer: 320 })}
          <div>
            <p class="inixio__founder-name">${esc(p.founder)}</p>
            <p class="inixio__founder-title">${esc(p.title)}</p>
            <p class="inixio__founder-role">${esc(p.designation)}</p>
          </div>
        </div>
        <section class="inixio__contact" aria-labelledby="inixio-contact-title">
          <h3 id="inixio-contact-title">${esc(p.contactTitle)}</h3>
          <ul>
            <li><a href="${esc(p.website)}" target="_blank" rel="noopener noreferrer">${icon('globe')}<span><span class="inixio__contact-label">${esc(p.websiteLabel)}</span><span class="inixio__contact-value">${esc(site)}</span></span></a></li>
            <li><a href="mailto:${esc(p.email)}">${icon('mail')}<span><span class="inixio__contact-label">${esc(p.emailLabel)}</span><span class="inixio__contact-value">${esc(p.email)}</span></span></a></li>
            <li><a href="tel:${esc(tel)}">${icon('phone')}<span><span class="inixio__contact-label">${esc(p.phoneLabel)}</span><span class="inixio__contact-value">${esc(p.phone)}</span></span></a></li>
          </ul>
        </section>
      </div>
    </div>`;
}

export function initInixio(profile) {
  if (!profile) return;
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-inixio]');
    if (!trigger) return;
    dialog ||= createDialog({ id: 'inixio-dialog', className: 'dialog--sm dialog--inixio', label: profile.name });
    dialog.setContent(markup(profile), { labelledBy: 'inixio-title' });
    dialog.open(trigger);
  });
}
