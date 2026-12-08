// Shared project presentation: cards and the detail dialog with gallery.
import { esc, img, initials, resolve, externalAttrs } from './dom.js?v=2.0.10';
import { icon } from './icons.js?v=2.0.10';
import { createDialog } from './dialog.js?v=2.0.10';
import { galleryMarkup, mountGallery, openLightbox } from './gallery.js?v=2.0.10';

export const firstImage = (project) => project.images?.find((i) => !i.pending) || null;
export const realImages = (project) => (project.images || []).filter((i) => !i.pending);

export function categoryLabel(data, id) {
  return data.categories.find((c) => c.id === id)?.label || id;
}

export function groupLabel(data, id) {
  return data.groups.find((g) => g.id === id)?.label || '';
}

export function coverMarkup(project, data, { sizes = '(min-width: 1100px) 400px, (min-width: 680px) 50vw, 100vw', eager = false } = {}) {
  const cover = firstImage(project);
  if (cover) return img(cover.src, { alt: cover.alt, sizes, eager, prefer: 640 });
  return `<div class="cover-fallback" aria-hidden="true">
    <span class="cover-fallback__initials">${esc(initials(project.title))}</span>
    <span class="cover-fallback__label">${esc(categoryLabel(data, project.categories[0]))}</span>
  </div>`;
}

let dialog;
let galleryCtl;

function linkButtons(project) {
  return (project.links || []).map((l, i) => `<a class="btn btn--sm ${i === 0 ? 'btn--primary' : 'btn--ghost'}" href="${esc(l.url)}"${externalAttrs(l.url)}>${esc(l.label)}${icon('external')}</a>`).join('');
}

function listSection(title, items) {
  if (!items?.length) return '';
  return `<section class="project-detail__section"><h3>${esc(title)}</h3><ul class="check-list">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section>`;
}

function detailMarkup(project, data, { prev, next } = {}) {
  const images = project.images || [];
  const rec = project.recognition;
  return `
    <div class="dialog__scroll">
      ${images.length ? galleryMarkup(images, { label: project.title, eager: true }) : ''}
      <header class="project-detail__head">
        <div class="project-detail__meta">
          ${project.categories.map((c) => `<span class="tag tag--brass">${esc(categoryLabel(data, c))}</span>`).join('')}
          ${groupLabel(data, project.group) ? `<span class="tag">${esc(groupLabel(data, project.group))}</span>` : ''}
        </div>
        <h2 class="project-detail__title" id="project-title">${esc(project.title)}</h2>
        <p class="project-detail__client">${esc(project.client)}</p>
        ${project.links?.length ? `<div class="project-detail__links">${linkButtons(project)}</div>` : ''}
      </header>
      <div class="project-detail__grid">
        <div>
          <section class="project-detail__section"><h3>Overview</h3><p>${esc(project.overview)}</p></section>
          ${listSection('Responsibilities', project.responsibilities)}
          ${project.impact?.length ? `<section class="project-detail__section"><h3>Impact</h3>${project.impact.map((t) => `<p>${esc(t)}</p>`).join('')}</section>` : ''}
        </div>
        <aside class="project-detail__aside">
          ${rec ? `<div class="recognition-card">
            <div class="recognition-card__head">${icon('award')}<h3>${esc(rec.title)}</h3></div>
            <p>${esc(rec.text)}</p>
            <div class="recognition-card__photos">
              ${rec.images.map((im, i) => `<button type="button" data-rec-zoom="${i}" aria-label="View photo: ${esc(im.caption || im.alt)}">${img(im.src, { alt: im.alt, sizes: '200px', prefer: 640 })}</button>`).join('')}
            </div>
          </div>` : ''}
          <div class="aside-card">
            <h3>Tech stack</h3>
            <ul class="tag-list">${project.stack.map((s) => `<li class="tag">${esc(s)}</li>`).join('')}</ul>
          </div>
          ${project.highlights?.length ? `<div class="aside-card"><h3>Demonstrates</h3><ul class="tag-list">${project.highlights.map((s) => `<li class="tag tag--sage">${esc(s)}</li>`).join('')}</ul></div>` : ''}
        </aside>
      </div>
      ${prev || next ? `<nav class="project-detail__nav" aria-label="More projects">
        ${prev ? `<button type="button" data-goto="${esc(prev.slug)}">${icon('arrow-left')}<span>${esc(prev.title)}</span></button>` : '<span></span>'}
        ${next ? `<button type="button" data-goto="${esc(next.slug)}"><span>${esc(next.title)}</span>${icon('arrow-right')}</button>` : ''}
      </nav>` : ''}
    </div>`;
}

/**
 * Opens a project in the detail dialog.
 * @param {object} project
 * @param {object} data       projects.json
 * @param {{ list?: object[], trigger?: Element, onNavigate?: (slug: string) => void, onClose?: Function }} options
 */
export function openProject(project, data, { list = [], trigger, onNavigate, onClose } = {}) {
  dialog ||= createDialog({
    id: 'project-dialog',
    label: 'Project details',
    onClose: () => {
      galleryCtl?.destroy();
      dialog.onCloseHook?.();
    }
  });
  dialog.onCloseHook = onClose;

  const idx = list.findIndex((p) => p.slug === project.slug);
  const prev = idx > 0 ? list[idx - 1] : null;
  const next = idx > -1 && idx < list.length - 1 ? list[idx + 1] : null;

  galleryCtl?.destroy();
  dialog.setContent(detailMarkup(project, data, { prev, next }), { labelledBy: 'project-title' });
  if (!dialog.isOpen) dialog.open(trigger);
  else dialog.el.querySelector('.dialog__scroll')?.scrollTo({ top: 0 });

  galleryCtl = mountGallery(dialog.el, {
    onZoom: (i) => openLightbox(project.images, i, { label: project.title })
  });

  dialog.el.querySelectorAll('[data-rec-zoom]').forEach((btn) => btn.addEventListener('click', () => {
    openLightbox(project.recognition.images, Number(btn.dataset.recZoom), { label: project.recognition.title, trigger: btn });
  }));
  dialog.el.querySelectorAll('[data-goto]').forEach((btn) => btn.addEventListener('click', () => onNavigate?.(btn.dataset.goto)));
}

export function closeProject() {
  dialog?.close();
}

export function projectHref(slug) {
  return `${resolve('projects/')}#${encodeURIComponent(slug)}`;
}
