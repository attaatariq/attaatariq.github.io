// Blog page: JSON-driven post list with tag filtering and article dialogs.
import { esc, html, render, resolve, qs, qsa } from './dom.js?v=2.0.10';
import { icon } from './icons.js?v=2.0.10';
import { postCard, bindPostCards, openArticle } from './posts.js?v=2.0.10';
import { observeReveals } from './motion.js?v=2.0.10';

export function renderBlog({ blog }) {
  const posts = [...(blog.posts || [])].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const list = qs('#blog-list');

  if (!posts.length) {
    const topics = ['Backend architecture', 'Passwordless security', 'DevOps & CI/CD', 'AI integration', 'Government systems'];
    render(list, html`
      <div class="empty-state" data-reveal>
        <span class="empty-state__icon">${icon('pen')}</span>
        <h2>${esc(blog.emptyState.title)}</h2>
        <p>${esc(blog.emptyState.text)}</p>
        <ul class="blog-topics" aria-label="Planned topics">${topics.map((t) => `<li class="tag tag--brass">${esc(t)}</li>`).join('')}</ul>
        <div class="empty-state__actions">
          <a class="btn btn--primary" href="${esc(resolve('projects/'))}">Explore projects${icon('arrow-right', 'icon--arrow')}</a>
          <a class="btn btn--ghost" href="${esc(resolve('#contact'))}">${icon('mail')}Get in touch</a>
        </div>
      </div>`);
    observeReveals(list);
    return;
  }

  const tags = [...new Set(posts.flatMap((p) => p.tags || []))].sort();
  let active = 'all';

  render('#blog-toolbar', tags.length ? html`
    <div class="chip-row blog-toolbar" role="group" aria-label="Filter articles by topic">
      <button type="button" class="chip" data-tag="all" aria-pressed="true">All <span class="chip__count">${posts.length}</span></button>
      ${tags.map((t) => `<button type="button" class="chip" data-tag="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}
    </div>` : '');

  const draw = () => {
    const shown = posts.filter((p) => active === 'all' || (p.tags || []).includes(active));
    list.innerHTML = `<div class="posts-grid">${shown.map((p) => postCard(p, { headingLevel: 2 })).join('')}</div>`;
    observeReveals(list);
  };

  qsa('[data-tag]').forEach((chip) => chip.addEventListener('click', () => {
    active = chip.dataset.tag;
    qsa('[data-tag]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    draw();
  }));

  bindPostCards(list, posts);
  draw();

  const hash = decodeURIComponent(location.hash.slice(1));
  const deep = posts.find((p) => p.slug === hash);
  if (deep) requestAnimationFrame(() => openArticle(deep));
}
