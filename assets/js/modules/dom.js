// DOM, URL and image helpers shared by every page.

// Site root, derived from this module's location (assets/js/modules/dom.js).
export const ROOT = new URL('../../../', import.meta.url);

export const qs = (sel, scope = document) => scope.querySelector(sel);
export const qsa = (sel, scope = document) => [...scope.querySelectorAll(sel)];

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const isExternal = (url) => /^https?:\/\//i.test(url) && !url.startsWith(ROOT.origin);

// Resolves a site-relative path (as stored in JSON) to an absolute URL.
export function resolve(path = '') {
  if (!path) return ROOT.href;
  if (/^(https?:|mailto:|tel:|data:|blob:)/i.test(path)) return path;
  return new URL(path, ROOT).href;
}

// Link to a home-page section from any page.
export function sectionHref(id, page) {
  return page === 'home' ? `#${id}` : `${ROOT.href}#${id}`;
}

export function externalAttrs(url) {
  return isExternal(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
}

export function html(strings, ...values) {
  return strings.reduce((out, str, i) => out + str + (i < values.length ? values[i] ?? '' : ''), '');
}

export function render(target, markup) {
  const el = typeof target === 'string' ? qs(target) : target;
  if (el) el.innerHTML = markup;
  return el;
}

export function initials(text) {
  return String(text)
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// ---------- Responsive images ----------
let imageManifest = {};
export function setImageManifest(manifest) {
  imageManifest = manifest?.images || {};
}

export function imageInfo(src) {
  return imageManifest[src] || null;
}

/**
 * Builds an <img> for a JSON image path, using the optimized WebP variants
 * from images.json when available and falling back to the original file.
 */
export function img(src, { alt = '', sizes = '100vw', eager = false, className = '', prefer = 1200, attrs = '' } = {}) {
  const info = imageInfo(src);
  const original = resolve(src);
  let source = original;
  let srcset = '';
  let dims = '';
  if (info?.variants?.length) {
    const sorted = [...info.variants].sort((a, b) => a.width - b.width);
    const pick = sorted.find((v) => v.width >= prefer) || sorted[sorted.length - 1];
    source = resolve(pick.src);
    srcset = sorted.map((v) => `${resolve(v.src)} ${v.width}w`).join(', ');
    dims = ` width="${info.width}" height="${info.height}"`;
  }
  return `<img src="${esc(source)}"${srcset ? ` srcset="${esc(srcset)}" sizes="${esc(sizes)}"` : ''}${dims} alt="${esc(alt)}"${className ? ` class="${className}"` : ''} loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''} data-original="${esc(original)}" ${attrs}>`;
}

// If an optimized variant is missing, retry once with the original file.
export function installImageFallback(scope = document) {
  scope.addEventListener('error', (event) => {
    const el = event.target;
    if (!(el instanceof HTMLImageElement) || !el.dataset.original || el.dataset.fellBack) return;
    el.dataset.fellBack = '1';
    el.removeAttribute('srcset');
    el.src = el.dataset.original;
  }, true);
}

export function largestVariant(src) {
  const info = imageInfo(src);
  if (!info?.variants?.length) return resolve(src);
  const sorted = [...info.variants].sort((a, b) => b.width - a.width);
  return resolve(sorted[0].src);
}

// ---------- Dates ----------
export function monthsBetween(start, end) {
  const [sy, sm] = start.split('-').map(Number);
  const [ey, em] = end ? end.split('-').map(Number) : [new Date().getFullYear(), new Date().getMonth() + 1];
  return (ey - sy) * 12 + (em - sm) + 1;
}

export function formatDuration(months) {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts = [];
  if (y) parts.push(`${y} yr${y > 1 ? 's' : ''}`);
  if (m) parts.push(`${m} mo${m > 1 ? 's' : ''}`);
  return parts.join(' ');
}

export function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function debounce(fn, wait = 150) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}
