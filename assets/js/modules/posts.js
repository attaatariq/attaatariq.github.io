// Blog post card shared by the home page teaser and the blog page.
import { esc, html, img, resolve, formatDate, externalAttrs, qs } from './dom.js?v=2.0.12';
import { createDialog } from './dialog.js?v=2.0.12';
import { icon } from './icons.js?v=2.0.12';

let articleDialog;

function formatBody(blocks = []) {
  return blocks.map((block) => {
    const text = String(block ?? '');
    if (text.startsWith('### ')) return `<h3>${esc(text.slice(4))}</h3>`;
    if (/^\d+\.\s+\*\*/.test(text) || text.startsWith('- **') || text.startsWith('- ')) {
      // Single-line list items rendered as paragraphs with light emphasis already in text
    }
    // Bold **segments**
    const withBold = esc(text).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    if (text.startsWith('- ')) return `<ul><li>${withBold.slice(2)}</li></ul>`;
    if (/^\d+\.\s+/.test(text)) return `<p>${withBold}</p>`;
    return `<p>${withBold}</p>`;
  }).join('');
}

function articleMarkup(post) {
  return html`
    <div class="dialog__scroll article">
      ${post.cover?.src ? `<div class="article__cover">${img(post.cover.src, { alt: post.cover.alt || '', sizes: '(min-width: 880px) 880px, 100vw', prefer: 1200, eager: true })}</div>` : ''}
      <header class="article__header">
        <div class="article__meta">
          ${post.date ? `<time datetime="${esc(post.date)}">${esc(formatDate(post.date))}</time>` : ''}
          ${post.readingTime ? `<span>${esc(post.readingTime)}</span>` : ''}
        </div>
        <h2 id="article-title" class="article__title">${esc(post.title)}</h2>
        ${post.tags?.length ? `<ul class="tag-list article__tags">${post.tags.map((t) => `<li class="tag tag--brass">${esc(t)}</li>`).join('')}</ul>` : ''}
      </header>
      <div class="article__body">${formatBody(post.body)}</div>
    </div>`;
}

/**
 * Opens an in-site article dialog for a post with body content.
 */
export function openArticle(post, trigger) {
  if (!post) return;
  if (post.external && post.url && !post.body?.length) {
    window.open(post.url, '_blank', 'noopener,noreferrer');
    return;
  }
  articleDialog ||= createDialog({
    id: 'article-dialog',
    className: 'dialog--article',
    label: 'Article',
    onClose: () => {
      if (location.hash.slice(1) === post.slug) {
        history.replaceState(null, '', `${location.pathname}${location.search}`);
      }
    }
  });
  articleDialog.setContent(articleMarkup(post), { labelledBy: 'article-title' });
  if (!articleDialog.isOpen) articleDialog.open(trigger || qs('main'));
  else articleDialog.el.querySelector('.dialog__scroll')?.scrollTo({ top: 0 });
  if (post.slug && location.hash.slice(1) !== post.slug) {
    history.replaceState(null, '', `#${post.slug}`);
  }
}

export function postCard(post, { headingLevel = 3 } = {}) {
  const hasBody = Array.isArray(post.body) && post.body.length;
  const href = hasBody
    ? `#${esc(post.slug)}`
    : (post.url ? (post.external ? post.url : resolve(post.url)) : '#');
  const h = `h${headingLevel}`;
  return `<article class="post-card card spotlight" data-reveal data-post-slug="${esc(post.slug || '')}">
    ${post.cover?.src ? `<div class="post-card__media media">${img(post.cover.src, { alt: post.cover.alt || '', sizes: '(min-width: 1100px) 400px, 100vw', prefer: 640 })}</div>` : ''}
    <div class="post-card__body">
      <div class="post-card__meta">${post.date ? `<time datetime="${esc(post.date)}">${esc(formatDate(post.date))}</time>` : ''}${post.readingTime ? `<span>${esc(post.readingTime)}</span>` : ''}</div>
      <${h}><a href="${href}" data-open-post="${esc(post.slug || '')}"${hasBody ? '' : externalAttrs(href)}>${esc(post.title)}</a></${h}>
      <p>${esc(post.excerpt)}</p>
      ${post.tags?.length ? `<ul class="tag-list">${post.tags.map((t) => `<li class="tag">${esc(t)}</li>`).join('')}</ul>` : ''}
    </div>
  </article>`;
}

/** Bind click handlers for in-site article cards within a root. */
export function bindPostCards(root, posts) {
  const bySlug = Object.fromEntries((posts || []).map((p) => [p.slug, p]));
  root?.addEventListener('click', (event) => {
    const link = event.target.closest('[data-open-post]');
    if (!link) return;
    const post = bySlug[link.dataset.openPost];
    if (!post?.body?.length) return;
    event.preventDefault();
    openArticle(post, link);
  });
}
