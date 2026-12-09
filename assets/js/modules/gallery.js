// Image gallery (scroll-snap slider with thumbnails, swipe and keyboard)
// plus a fullscreen lightbox that reuses the same slider.
import { esc, img, initials } from './dom.js?v=2.0.16';
import { icon } from './icons.js?v=2.0.16';
import { createDialog } from './dialog.js?v=2.0.16';

let seq = 0;

function slide(image, i, total, { label, large, eager }) {
  if (image.pending) {
    return `<figure class="gallery__slide is-pending" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${total}">
      <div class="cover-fallback" role="img" aria-label="${esc(image.alt || label)}: screenshot coming soon">
        <span class="cover-fallback__initials" aria-hidden="true">${esc(initials(label))}</span>
        <span class="cover-fallback__label">Screenshot coming soon</span>
      </div>
    </figure>`;
  }
  return `<figure class="gallery__slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${total}">
    ${img(image.src, { alt: image.alt || label, sizes: large ? '100vw' : '(min-width: 1080px) 1080px, 100vw', prefer: large ? 1920 : 1200, eager: eager && i === 0, attrs: large ? '' : `data-zoom="${i}"` })}
    ${image.caption ? `<figcaption>${esc(image.caption)}</figcaption>` : ''}
  </figure>`;
}

export function galleryMarkup(images, { label = 'Gallery', large = false, eager = false } = {}) {
  const id = `gallery-${++seq}`;
  const total = images.length;
  const multi = total > 1;
  return `<div class="gallery" data-gallery id="${id}">
    <div class="gallery__track" tabindex="0" role="region" aria-roledescription="carousel" aria-label="${esc(label)} screenshots">
      ${images.map((image, i) => slide(image, i, total, { label, large, eager })).join('')}
    </div>
    ${multi ? `
      <button type="button" class="icon-btn gallery__nav gallery__nav--prev" data-gallery-prev aria-label="Previous image" aria-controls="${id}">${icon('chevron-left')}</button>
      <button type="button" class="icon-btn gallery__nav gallery__nav--next" data-gallery-next aria-label="Next image" aria-controls="${id}">${icon('chevron-right')}</button>` : ''}
    ${multi && !large ? `<div class="gallery__bar">
      <div class="gallery__thumbs">
        ${images.map((image, i) => `<button type="button" class="gallery__thumb" data-gallery-thumb="${i}" aria-label="Show image ${i + 1}: ${esc(image.caption || image.alt || '')}"${i === 0 ? ' aria-current="true"' : ''}>
          ${image.pending ? `<span class="cover-fallback"><span class="cover-fallback__initials" style="font-size:1rem">${esc(initials(label))}</span></span>` : img(image.src, { alt: '', sizes: '72px', prefer: 640 })}
        </button>`).join('')}
      </div>
      <span class="gallery__count" aria-live="polite"><span data-gallery-index>1</span> / ${total}</span>
    </div>` : ''}
    ${large && multi ? `<span class="lightbox__count" aria-live="polite"><span data-gallery-index>1</span> / ${total}</span>` : ''}
  </div>`;
}

/**
 * Wires up a rendered gallery.
 * @param {Element} root  element containing [data-gallery]
 * @param {{ onZoom?: (index: number) => void, startAt?: number }} options
 */
export function mountGallery(root, { onZoom, startAt = 0 } = {}) {
  const gallery = root.matches?.('[data-gallery]') ? root : root.querySelector('[data-gallery]');
  if (!gallery) return null;
  const track = gallery.querySelector('.gallery__track');
  const slides = [...track.children];
  const prev = gallery.querySelector('[data-gallery-prev]');
  const next = gallery.querySelector('[data-gallery-next]');
  const thumbs = [...gallery.querySelectorAll('[data-gallery-thumb]')];
  const counters = [...gallery.querySelectorAll('[data-gallery-index]')];
  let index = 0;

  const go = (i, smooth = true) => {
    const target = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: target * track.clientWidth, behavior: smooth ? 'smooth' : 'instant' });
  };

  const sync = () => {
    const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    if (i === index && counters[0]?.textContent === String(i + 1)) return;
    index = i;
    counters.forEach((c) => { c.textContent = String(i + 1); });
    thumbs.forEach((t, n) => (n === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
    thumbs[i]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (prev) prev.disabled = i === 0;
    if (next) next.disabled = i === slides.length - 1;
  };

  let raf = 0;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(sync);
  }, { passive: true });

  prev?.addEventListener('click', () => go(index - 1));
  next?.addEventListener('click', () => go(index + 1));
  thumbs.forEach((t) => t.addEventListener('click', () => go(Number(t.dataset.galleryThumb))));

  track.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); go(index + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(index - 1); }
    if (event.key === 'Home') { event.preventDefault(); go(0); }
    if (event.key === 'End') { event.preventDefault(); go(slides.length - 1); }
  });

  if (onZoom) {
    track.addEventListener('click', (event) => {
      const z = event.target.closest('[data-zoom]');
      if (z) onZoom(Number(z.dataset.zoom));
    });
  }

  const ro = new ResizeObserver(() => go(index, false));
  ro.observe(track);

  if (startAt) requestAnimationFrame(() => go(startAt, false));
  sync();

  return { go, get index() { return index; }, destroy: () => ro.disconnect() };
}

let lightbox;
let lightboxController;

const MOBILE_PREVIEW_MQ = '(max-width: 719px)';

export function openLightbox(images, startAt = 0, { label = 'Image', trigger } = {}) {
  // Fullscreen image preview is desktop/tablet only.
  if (matchMedia(MOBILE_PREVIEW_MQ).matches) return;
  const visible = images.filter((i) => !i.pending);
  if (!visible.length) return;
  lightbox ||= createDialog({ id: 'lightbox', label: 'Image viewer', className: 'lightbox', onClose: () => lightboxController?.destroy() });
  lightbox.setContent(galleryMarkup(visible, { label, large: true }));
  lightbox.el.setAttribute('aria-label', `${label}: image viewer`);
  lightbox.open(trigger);
  const visibleStart = images.slice(0, startAt).filter((i) => !i.pending).length;
  lightboxController = mountGallery(lightbox.el, { startAt: Math.min(visibleStart, visible.length - 1) });

  // Clicking the dark area around an image closes the viewer.
  lightbox.el.querySelectorAll('.gallery__slide').forEach((s) => {
    s.addEventListener('click', (event) => {
      if (event.target === s) lightbox.close();
    });
  });
  lightbox.el.querySelector('.gallery__track')?.focus({ preventScroll: true });
}
