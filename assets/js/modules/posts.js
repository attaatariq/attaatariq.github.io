// Blog post card shared by the home page teaser and the blog page.
import { esc, img, resolve, formatDate, externalAttrs } from './dom.js?v=2.0.0';

export function postCard(post, { headingLevel = 3 } = {}) {
  const url = post.url ? (post.external ? post.url : resolve(post.url)) : '#';
  const h = `h${headingLevel}`;
  return `<article class="post-card card spotlight" data-reveal>
    ${post.cover?.src ? `<div class="post-card__media media">${img(post.cover.src, { alt: post.cover.alt || '', sizes: '(min-width: 1100px) 400px, 100vw', prefer: 640 })}</div>` : ''}
    <div class="post-card__body">
      <div class="post-card__meta">${post.date ? `<time datetime="${esc(post.date)}">${esc(formatDate(post.date))}</time>` : ''}${post.readingTime ? `<span>${esc(post.readingTime)}</span>` : ''}</div>
      <${h}><a href="${esc(url)}"${externalAttrs(url)}>${esc(post.title)}</a></${h}>
      <p>${esc(post.excerpt)}</p>
      ${post.tags?.length ? `<ul class="tag-list">${post.tags.map((t) => `<li class="tag">${esc(t)}</li>`).join('')}</ul>` : ''}
    </div>
  </article>`;
}
