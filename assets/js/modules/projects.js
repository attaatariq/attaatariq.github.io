// Projects page: filtering, search, sorting, deep-linkable detail dialog.
import { esc, html, render, qs, qsa, debounce } from './dom.js?v=2.0.10';
import { icon } from './icons.js?v=2.0.10';
import { coverMarkup, openProject, closeProject, realImages, categoryLabel, groupLabel } from './project-ui.js?v=2.0.10';
import { observeReveals, initCounters } from './motion.js?v=2.0.10';

const SORTS = {
  featured: { label: 'Featured first', fn: (a, b) => Number(!!b.flagship) - Number(!!a.flagship) || Number(!!b.featured) - Number(!!a.featured) || a._i - b._i },
  recent: { label: 'Most recent', fn: (a, b) => a._g - b._g || a._i - b._i },
  az: { label: 'A – Z', fn: (a, b) => a.title.localeCompare(b.title) }
};

export function renderProjects({ projects: data }) {
  const groupOrder = new Map(data.groups.map((g, i) => [g.id, i]));
  const all = data.projects.map((p, i) => ({ ...p, _i: i, _g: groupOrder.get(p.group) ?? 99 }));
  const params = new URLSearchParams(window.location.search);
  const state = {
    category: params.get('category') || 'all',
    group: params.get('group') || 'all',
    sort: SORTS[params.get('sort')] ? params.get('sort') : 'featured',
    q: params.get('q') || ''
  };
  let current = [];

  const withScreens = all.filter((p) => realImages(p).length).length;
  render('#projects-stats', html`
    <div class="stat"><span class="stat__value"><span data-count="${all.length}">${all.length}</span></span><span class="stat__label">Projects</span></div>
    <div class="stat"><span class="stat__value"><span data-count="${data.categories.length}">${data.categories.length}</span></span><span class="stat__label">Categories</span></div>
    <div class="stat"><span class="stat__value"><span data-count="${withScreens}">${withScreens}</span></span><span class="stat__label">With screenshots</span></div>
    <div class="stat"><span class="stat__value"><span data-count="${data.groups.length}">${data.groups.length}</span></span><span class="stat__label">Organizations & tracks</span></div>`);

  const countFor = (id) => all.filter((p) => p.categories.includes(id)).length;
  render('#projects-toolbar', html`
    <div class="container">
      <div class="toolbar__row">
        <div class="search">
          ${icon('search')}
          <label class="visually-hidden" for="project-search">Search projects</label>
          <input class="input" id="project-search" type="search" placeholder="Search by name, technology or keyword…" autocomplete="off" value="${esc(state.q)}">
        </div>
        <div>
          <label class="visually-hidden" for="project-group">Filter by organization</label>
          <select class="select" id="project-group">
            <option value="all">All organizations</option>
            ${data.groups.map((g) => `<option value="${g.id}"${state.group === g.id ? ' selected' : ''}>${esc(g.label)}${g.period ? ` (${esc(g.period)})` : ''}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="visually-hidden" for="project-sort">Sort projects</label>
          <select class="select" id="project-sort">
            ${Object.entries(SORTS).map(([k, s]) => `<option value="${k}"${state.sort === k ? ' selected' : ''}>${esc(s.label)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="chip-row toolbar__chips" role="group" aria-label="Filter by category">
        <button type="button" class="chip" data-category="all" aria-pressed="${state.category === 'all'}">All <span class="chip__count">${all.length}</span></button>
        ${data.categories.map((c) => `<button type="button" class="chip" data-category="${c.id}" aria-pressed="${state.category === c.id}">${esc(c.label)} <span class="chip__count">${countFor(c.id)}</span></button>`).join('')}
      </div>
    </div>`);

  const grid = qs('#project-grid');
  const meta = qs('#results-meta');
  const search = qs('#project-search');

  const card = (p, i) => {
    const count = realImages(p).length;
    const metaBits = [categoryLabel(data, p.categories[0]), groupLabel(data, p.group)].filter(Boolean);
    return `<li class="${p.flagship ? 'is-flagship' : ''}" style="--i:${Math.min(i, 12)}">
      <article class="project-card card spotlight${p.flagship ? ' project-card--flagship' : ''}" data-tilt>
        <div class="project-card__media media">
          ${coverMarkup(p, data, { sizes: p.flagship ? '(min-width: 1100px) 820px, 100vw' : undefined })}
          ${p.recognition ? `<span class="work-card__badge">${icon('award')}${esc(p.recognition.title)}</span>` : ''}
          ${count > 1 ? `<span class="work-card__count">${icon('images')}${count}</span>` : ''}
        </div>
        <div class="project-card__body">
          <div class="project-card__meta">${metaBits.map((m) => `<span>${esc(m)}</span>`).join('')}</div>
          <h2><button type="button" data-open="${esc(p.slug)}" aria-haspopup="dialog">${esc(p.title)}</button></h2>
          <p>${esc(p.summary)}</p>
          <ul class="tag-list" aria-label="Technologies">${p.stack.slice(0, 4).map((s) => `<li class="tag">${esc(s)}</li>`).join('')}${p.stack.length > 4 ? `<li class="tag">+${p.stack.length - 4}</li>` : ''}</ul>
        </div>
        <div class="project-card__foot" aria-hidden="true"><span>View details</span>${icon('arrow-right')}</div>
      </article>
    </li>`;
  };

  const syncURL = () => {
    const p = new URLSearchParams();
    if (state.category !== 'all') p.set('category', state.category);
    if (state.group !== 'all') p.set('group', state.group);
    if (state.sort !== 'featured') p.set('sort', state.sort);
    if (state.q) p.set('q', state.q);
    const qsStr = p.toString();
    history.replaceState(history.state, '', `${window.location.pathname}${qsStr ? `?${qsStr}` : ''}${window.location.hash}`);
  };

  const draw = () => {
    const q = state.q.trim().toLowerCase();
    current = all
      .filter((p) => state.category === 'all' || p.categories.includes(state.category))
      .filter((p) => state.group === 'all' || p.group === state.group)
      .filter((p) => !q || [p.title, p.client, p.summary, p.overview, ...p.stack, ...(p.responsibilities || [])].join(' ').toLowerCase().includes(q))
      .sort(SORTS[state.sort].fn);

    const filtered = state.category !== 'all' || state.group !== 'all' || q;
    meta.innerHTML = `<span>Showing ${current.length} of ${all.length} projects</span>${filtered ? '<button type="button" data-reset>Clear filters</button>' : ''}`;

    if (current.length) {
      grid.innerHTML = current.map(card).join('');
      grid.hidden = false;
      qs('#no-results').hidden = true;
    } else {
      grid.innerHTML = '';
      grid.hidden = true;
      qs('#no-results').hidden = false;
    }
    syncURL();
  };

  qsa('[data-category]').forEach((chip) => chip.addEventListener('click', () => {
    state.category = chip.dataset.category;
    qsa('[data-category]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    draw();
  }));
  qs('#project-group').addEventListener('change', (e) => { state.group = e.target.value; draw(); });
  qs('#project-sort').addEventListener('change', (e) => { state.sort = e.target.value; draw(); });
  search.addEventListener('input', debounce(() => { state.q = search.value; draw(); }, 140));

  const reset = () => {
    Object.assign(state, { category: 'all', group: 'all', q: '' });
    search.value = '';
    qs('#project-group').value = 'all';
    qsa('[data-category]').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.category === 'all')));
    draw();
  };
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-reset]')) reset();
  });

  // ----- Detail dialog with hash deep links (projects/#slug) -----
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  let closingFromHash = false;

  const show = (slug, trigger) => {
    const project = bySlug.get(slug);
    if (!project) return;
    openProject(project, data, {
      list: current.length ? current : all,
      trigger,
      onNavigate: (next) => {
        history.replaceState(null, '', `#${encodeURIComponent(next)}`);
        show(next);
      },
      onClose: () => {
        if (closingFromHash) { closingFromHash = false; return; }
        if (window.location.hash) history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
      }
    });
    document.title = `${project.title} | Projects | Atta Ullah Tariq`;
  };

  const baseTitle = document.title;
  const fromHash = () => {
    const slug = decodeURIComponent(window.location.hash.slice(1));
    if (slug && bySlug.has(slug)) show(slug);
    else if (qs('#project-dialog[open]')) {
      closingFromHash = true;
      closeProject();
      document.title = baseTitle;
    }
  };

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open]');
    if (!btn) return;
    history.pushState(null, '', `#${encodeURIComponent(btn.dataset.open)}`);
    show(btn.dataset.open, btn);
  });
  window.addEventListener('hashchange', fromHash);
  document.addEventListener('close', () => { if (!qs('#project-dialog[open]')) document.title = baseTitle; }, true);

  draw();
  initCounters(qs('#projects-stats'));
  observeReveals();
  if (window.location.hash) fromHash();
}
