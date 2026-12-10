// Home page: renders every section from content.json, projects.json and blog.json.
import { esc, html, img, render, resolve, qs, qsa, monthsBetween, formatDuration, externalAttrs, debounce, prefersReducedMotion, initials } from './dom.js?v=3.0.0';
import { postCard, bindPostCards } from './posts.js?v=3.0.0';
import { icon } from './icons.js?v=3.0.0';
import { coverMarkup, projectHref, realImages, categoryLabel } from './project-ui.js?v=3.0.0';
import { openLightbox } from './gallery.js?v=3.0.0';
import { initRotator } from './motion.js?v=3.0.0';
import { initComposer } from './contact.js?v=3.0.0';

const sectionHead = ({ eyebrow, title, intro }, extra = '') => html`
  <header class="section-head" data-reveal>
    <span class="eyebrow">${esc(eyebrow)}</span>
    <h2 class="section-title">${esc(title)}</h2>
    ${intro ? `<p class="section-intro">${esc(intro)}</p>` : ''}
    ${extra}
  </header>`;

function statValue(stat, projects, content) {
  if (stat.source === 'projects') return projects.projects.length;
  if (stat.source === 'domains') return content.domains.items.length;
  return stat.value;
}

function renderHero(content, projects, settings) {
  const { hero, profile, socials } = content;
  const [first, ...rest] = profile.name.split(' ');
  const last = rest.pop();
  const middle = rest.join(' ');
  const root = qs('#hero-content');

  root.setAttribute('data-spotlight', '');
  root.setAttribute('data-ambient', '');

  render(root, html`
    <div class="blueprint" aria-hidden="true"></div>
    <div class="hero__glow" aria-hidden="true"></div>
    <div class="hero__spotlight" aria-hidden="true"></div>
    <div class="container hero__grid">
      <div class="hero__copy">
        <span class="status-pill" data-enter style="--enter:0"><span class="status-pill__dot" aria-hidden="true"></span>${esc(hero.eyebrow)}</span>
        <div data-enter style="--enter:1">
          <p class="hero__hello"><span>//</span> ${esc(hero.greeting)}</p>
          <h1 class="hero__name">
            <span class="hero__name-line">${esc(first)}${middle ? ` ${esc(middle)}` : ''}</span><span class="hero__name-line hero__name-accent"> ${esc(last)}</span>
          </h1>
        </div>
        <p class="hero__role" data-enter style="--enter:2">${esc(hero.title)}</p>
        <p class="rotator" data-rotator data-enter style="--enter:3">
          <span>${esc(hero.rotatingPrefix)}</span>
          <span class="rotator__window" aria-hidden="true">
            ${hero.rotating.map((w, i) => `<span class="rotator__word${i === 0 ? ' is-active' : ''}">${esc(w)}</span>`).join('')}
          </span>
          <span class="visually-hidden">${esc(hero.rotating.join(', '))}</span>
        </p>
        <p class="hero__lead" data-enter style="--enter:4">${esc(hero.lead)}</p>
        <div class="hero__actions" data-enter style="--enter:5">
          <a class="btn btn--primary" href="${esc(resolve(hero.primaryCta.href))}" data-magnetic><span class="hero__cta-full">${esc(hero.primaryCta.label)}</span><span class="hero__cta-short">My Work</span>${icon('arrow-right', 'icon--arrow')}</a>
          <a class="btn btn--ghost" href="${esc(resolve(profile.cv))}" download="${esc(profile.cvFileName)}">${icon('download', 'icon--download')}<span class="hero__cta-full">${esc(profile.cvLabel)}</span><span class="hero__cta-short">CV</span></a>
          <a class="link-arrow" href="${esc(hero.secondaryCta.href)}">${esc(hero.secondaryCta.label)}${icon('arrow-right')}</a>
        </div>
        <ul class="hero__socials socials" data-enter style="--enter:6" aria-label="Social profiles">
          ${socials.map((s) => `<li><a class="icon-btn" href="${esc(s.url)}"${externalAttrs(s.url)} aria-label="${esc(s.label)} (${esc(s.handle)})" title="${esc(s.label)}">${icon(s.id)}</a></li>`).join('')}
        </ul>
        <dl class="hero__stats" data-enter style="--enter:7">
          ${hero.stats.map((s) => {
            const v = statValue(s, projects, content);
            return `<div class="stat"><dt class="visually-hidden">${esc(s.label)}</dt><dd><span class="stat__value"><span data-count="${v}">${v}</span>${s.suffix ? `<sup>${esc(s.suffix)}</sup>` : ''}</span><span class="stat__label" aria-hidden="true">${esc(s.label)}</span></dd></div>`;
          }).join('')}
        </dl>
      </div>
      <div class="hero__visual" data-enter style="--enter:3">
        <svg class="hero-orbit" viewBox="0 0 520 520" focusable="false" aria-hidden="true">
          <g class="hero-orbit__ring hero-orbit__ring--outer">
            <circle cx="260" cy="260" r="244"></circle>
            <circle class="hero-orbit__node hero-orbit__node--brass" cx="260" cy="16" r="6"></circle>
            <circle class="hero-orbit__node hero-orbit__node--sage" cx="475" cy="378" r="5"></circle>
          </g>
          <g class="hero-orbit__ring hero-orbit__ring--inner">
            <circle cx="260" cy="260" r="196"></circle>
            <circle class="hero-orbit__node hero-orbit__node--bright" cx="64" cy="260" r="6"></circle>
            <circle class="hero-orbit__node hero-orbit__node--brass" cx="399" cy="399" r="4"></circle>
          </g>
        </svg>
        <div class="hero__portrait" data-parallax="0.06">
          ${img(profile.photo.hero, { alt: profile.photo.heroAlt, sizes: '(min-width: 980px) 700px, 90vw', prefer: 526, eager: true })}
        </div>
        <div class="float-card float-card--a" aria-hidden="true">
          <span class="float-card__icon">${icon('award')}</span>
          <span><strong>${esc(profile.badge)}</strong>WWF MIS · Govt. of Pakistan</span>
        </div>
        <div class="float-card float-card--b" aria-hidden="true">
          <span class="float-card__icon">${icon('shield')}</span>
          <span><strong>Passkeys · MFA</strong>20+ RBAC roles</span>
        </div>
        <div class="float-card float-card--c" aria-hidden="true">
          <span class="float-card__icon">${icon('cloud')}</span>
          <span><strong>CI/CD to production</strong>Linux · Docker · AWS</span>
        </div>
      </div>
    </div>
    <a class="hero__scroll" href="#about" aria-label="Scroll to About"></a>`);

  initRotator(qs('[data-rotator]'), settings.motion?.rotateIntervalMs);
}

function renderMarquee(content) {
  const items = content.hero.marquee.map((t) => `<span class="marquee__item">${esc(t)}</span>`).join('');
  render('#marquee', `<div class="marquee__track"><div class="marquee__group">${items}</div><div class="marquee__group" aria-hidden="true">${items}</div></div>`);
  qs('#marquee').setAttribute('aria-label', 'Core technologies');
}

function renderAbout(content) {
  const { about, profile } = content;
  render('#about-content', html`
    <div class="container about__grid">
      <div class="about__media" data-reveal="left">
        <div class="about__frame ticks">
          ${img(profile.photo.about, { alt: profile.photo.aboutAlt, sizes: '(min-width: 980px) 520px, 100vw', prefer: 800 })}
          <span class="about__badge status-pill">${icon('map-pin')}${esc(profile.location.label)}</span>
        </div>
        <dl class="about__facts">
          ${about.facts.map((f) => `<div class="about__fact"><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}
        </dl>
      </div>
      <div class="about__body">
        <header data-reveal>
          <span class="eyebrow">${esc(about.eyebrow)}</span>
          <h2 class="section-title" style="margin-top:1rem">${esc(about.title)}</h2>
        </header>
        <div class="about__text" data-reveal>${about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
        <aside class="ai-note" data-reveal>
          <h3>${icon('sparkles')}${esc(about.aiStatement.title)}</h3>
          <p>${esc(about.aiStatement.text)}</p>
        </aside>
        <div class="about__sign" data-reveal>
          <img src="${esc(resolve(profile.photo.signature))}" alt="" width="92" height="105" loading="lazy" decoding="async">
          <p><strong>${esc(profile.name)}</strong>${esc(profile.brandRole)}</p>
        </div>
      </div>
    </div>`);
}

function renderExpertise(content) {
  const { expertise } = content;
  const panel = (p) => html`
    <div class="expertise__panel-body">
      <span class="eyebrow">${esc(p.number)} / 0${expertise.pillars.length}</span>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.text)}</p>
      <ul class="check-list">${p.points.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    </div>
    <span class="expertise__panel-num" aria-hidden="true">${esc(p.number)}</span>`;

  render('#expertise-content', html`
    <div class="container">
      ${sectionHead(expertise)}
      <div class="expertise" data-reveal>
        <div class="expertise__tabs" role="tablist" aria-label="Expertise areas" aria-orientation="vertical">
          ${expertise.pillars.map((p, i) => `<button type="button" role="tab" class="expertise__tab" id="tab-${p.id}" aria-controls="expertise-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-pillar="${i}">
            <span class="expertise__num">${esc(p.number)}</span><span class="expertise__label">${esc(p.title)}</span>${icon('arrow-right')}
          </button>`).join('')}
        </div>
        <div class="expertise__panel card ticks spotlight" id="expertise-panel" role="tabpanel" aria-labelledby="tab-${expertise.pillars[0].id}" tabindex="0">${panel(expertise.pillars[0])}</div>
      </div>
    </div>`);

  const root = qs('.expertise');
  const tabs = qsa('.expertise__tab');
  const panelEl = qs('#expertise-panel');
  let index = 0;
  let timer = null;
  const reduced = prefersReducedMotion();

  const select = (i, focus = false) => {
    index = (i + tabs.length) % tabs.length;
    tabs.forEach((t, n) => {
      t.setAttribute('aria-selected', String(n === index));
      t.tabIndex = n === index ? 0 : -1;
    });
    panelEl.setAttribute('aria-labelledby', tabs[index].id);
    panelEl.innerHTML = panel(expertise.pillars[index]);
    if (focus) tabs[index].focus();
  };

  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  const start = () => {
    if (reduced || timer) return;
    timer = setInterval(() => select(index + 1), 3000);
  };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { select(i); stop(); start(); });
    t.addEventListener('keydown', (e) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (keys[e.key]) {
        e.preventDefault();
        select(i + keys[e.key], true);
        stop();
        start();
      } else if (e.key === 'Home') { e.preventDefault(); select(0, true); stop(); start(); }
      else if (e.key === 'End') { e.preventDefault(); select(tabs.length - 1, true); stop(); start(); }
    });
  });

  root.addEventListener('pointerenter', stop);
  root.addEventListener('pointerleave', start);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', (e) => {
    if (!root.contains(e.relatedTarget)) start();
  });
  start();
}

function renderServices(content) {
  const { services } = content;
  render('#services-content', html`
    <div class="container">
      ${sectionHead(services)}
      <div class="services-grid">
        ${services.items.map((s, i) => `<article class="service spotlight" data-reveal style="--reveal-delay:${(i % 3) * 80}">
          <span class="service__index">${String(i + 1).padStart(2, '0')}</span>
          <span class="service__icon">${icon(s.icon)}</span>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.text)}</p>
        </article>`).join('')}
      </div>
    </div>`);
}

function renderSkills(content) {
  const { skills, domains } = content;
  const total = skills.groups.reduce((n, g) => n + g.items.length, 0);
  render('#skills-content', html`
    <div class="container">
      ${sectionHead(skills)}
      <div class="skills__toolbar" data-reveal>
        <div class="chip-row" role="group" aria-label="Filter skills by group">
          <button type="button" class="chip" aria-pressed="true" data-skill-group="all">All <span class="chip__count">${total}</span></button>
          ${skills.groups.map((g) => `<button type="button" class="chip" aria-pressed="false" data-skill-group="${g.id}">${esc(g.label)} <span class="chip__count">${g.items.length}</span></button>`).join('')}
        </div>
        <div class="search">
          ${icon('search')}
          <label class="visually-hidden" for="skill-search">Search skills</label>
          <input class="input" id="skill-search" type="search" placeholder="Search ${total} skills…" autocomplete="off">
        </div>
      </div>
      <p class="visually-hidden" aria-live="polite" id="skills-status"></p>
      <div class="skills__board" id="skills-board"></div>
      <div class="domains" data-reveal>
        <header class="domains__head">
          <div>
            <h3>${esc(domains.title)}</h3>
            ${domains.intro ? `<p class="domains__intro">${esc(domains.intro)}</p>` : ''}
          </div>
          <span class="domains__count" aria-hidden="true">${String(domains.items.length).padStart(2, '0')}</span>
        </header>
        <ul class="domains__grid" role="list">
          ${domains.items.map((d, i) => `<li class="domain" style="--domain-i:${i}">
            <span class="domain__icon">${icon(d.icon)}</span>
            <span class="domain__label">${esc(d.label)}</span>
          </li>`).join('')}
        </ul>
      </div>
    </div>`);

  const board = qs('#skills-board');
  const status = qs('#skills-status');
  const search = qs('#skill-search');
  let group = 'all';

  const highlight = (text, q) => {
    if (!q) return esc(text);
    const i = text.toLowerCase().indexOf(q);
    if (i < 0) return esc(text);
    return `${esc(text.slice(0, i))}<mark>${esc(text.slice(i, i + q.length))}</mark>${esc(text.slice(i + q.length))}`;
  };

  const draw = () => {
    const q = search.value.trim().toLowerCase();
    const groups = skills.groups
      .filter((g) => group === 'all' || g.id === group)
      .map((g) => ({ ...g, items: g.items.filter((s) => !q || s.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length);
    const count = groups.reduce((n, g) => n + g.items.length, 0);
    board.innerHTML = groups.length
      ? groups.map((g, i) => `<section class="skill-group card spotlight" style="animation-delay:${i * 40}ms" aria-label="${esc(g.label)}">
          <h3>${esc(g.label)} <span>${g.items.length}</span></h3>
          <ul class="tag-list">${g.items.map((s) => `<li class="tag skill-tag">${highlight(s, q)}</li>`).join('')}</ul>
        </section>`).join('')
      : `<p class="skills__empty">No skills match “${esc(search.value)}”. Try a broader term.</p>`;
    status.textContent = `${count} skill${count === 1 ? '' : 's'} shown`;
  };

  qsa('[data-skill-group]').forEach((chip) => chip.addEventListener('click', () => {
    group = chip.dataset.skillGroup;
    qsa('[data-skill-group]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    draw();
  }));
  search.addEventListener('input', debounce(draw, 120));
  draw();
}

function renderExperience(content, projects) {
  const { experience } = content;
  const bySlug = new Map(projects.projects.map((p) => [p.slug, p]));
  const VISIBLE = 3;

  render('#experience-content', html`
    <div class="container">
      ${sectionHead(experience)}
      <ol class="timeline">
        ${experience.items.map((job) => {
          const months = monthsBetween(job.start, job.end);
          const related = job.projects.map((s) => bySlug.get(s)).filter(Boolean);
          const extra = job.highlights.length > VISIBLE;
          return `<li class="job" data-reveal>
            <div class="job__when">
              <span class="job__period">${esc(job.period)}</span>
              <span class="job__duration">${esc(formatDuration(months))}</span>
              <span class="job__location">${esc(job.location)}</span>
            </div>
            <article class="job__card card spotlight">
              <header class="job__head">
                <h3>${esc(job.role)}</h3>
                <p class="job__company">${esc(job.company)}</p>
              </header>
              <ul class="job__list">${job.highlights.map((h, i) => `<li${i >= VISIBLE ? ' class="is-extra"' : ''}>${esc(h)}</li>`).join('')}</ul>
              ${extra ? `<button type="button" class="job__toggle" aria-expanded="false">Show ${job.highlights.length - VISIBLE} more</button>` : ''}
              <ul class="tag-list" aria-label="Technologies">${job.stack.map((s) => `<li class="tag">${esc(s)}</li>`).join('')}</ul>
              ${related.length ? `<div class="job__foot">
                <span class="job__foot-label">Projects in this role</span>
                <ul class="job__projects">${related.map((p) => `<li><a href="${esc(projectHref(p.slug))}">${esc(p.title)}</a></li>`).join('')}</ul>
              </div>` : ''}
            </article>
          </li>`;
        }).join('')}
      </ol>
    </div>`);

  qsa('.job__toggle').forEach((btn) => btn.addEventListener('click', () => {
    const card = btn.closest('.job__card');
    const open = card.classList.toggle('is-expanded');
    btn.setAttribute('aria-expanded', String(open));
    const hidden = card.querySelectorAll('.job__list li.is-extra').length;
    btn.textContent = open ? 'Show less' : `Show ${hidden} more`;
  }));
}

function workCard(project, data, { flagship = false, delay = 0 } = {}) {
  const count = realImages(project).length;
  const meta = [categoryLabel(data, project.categories[0]), project.client].filter(Boolean).join(' · ');
  return `<article class="work-card card spotlight${flagship ? ' work-card--flagship' : ''}" data-reveal style="--reveal-delay:${delay}"${flagship ? '' : ' data-tilt'}>
    <div class="work-card__media media">
      ${coverMarkup(project, data, { sizes: flagship ? '(min-width: 900px) 700px, 100vw' : '(min-width: 1100px) 400px, (min-width: 760px) 50vw, 100vw' })}
      ${project.recognition ? `<span class="work-card__badge">${icon('award')}${esc(project.recognition.title)}</span>` : ''}
      ${count > 1 ? `<span class="work-card__count">${icon('images')}${count}</span>` : ''}
    </div>
    <div class="work-card__content">
      <div class="work-card__body">
        <span class="work-card__meta">${esc(meta)}</span>
        <h3><a href="${esc(projectHref(project.slug))}">${esc(project.title)}</a></h3>
        <p>${esc(project.summary)}</p>
        <ul class="tag-list">${project.stack.slice(0, flagship ? 8 : 4).map((s) => `<li class="tag">${esc(s)}</li>`).join('')}</ul>
      </div>
      <div class="work-card__foot">
        <span class="link-arrow">View case study</span>
        <span class="work-card__arrow" aria-hidden="true">${icon('arrow-right')}</span>
      </div>
    </div>
  </article>`;
}

function renderWork(content, projects) {
  const { work } = content;
  const flagship = projects.projects.find((p) => p.flagship);
  const featured = projects.projects.filter((p) => p.featured && !p.flagship).slice(0, 6);
  render('#work-content', html`
    <div class="container">
      ${sectionHead(work)}
      <div class="work-grid">
        ${flagship ? workCard(flagship, projects, { flagship: true }) : ''}
        ${featured.map((p, i) => workCard(p, projects, { delay: (i % 3) * 90 })).join('')}
      </div>
      <div class="work__more" data-reveal>
        <a class="btn btn--primary" href="${esc(resolve(work.cta.href))}" data-magnetic>${esc(work.cta.label)} <span class="mono" style="opacity:.7">(${projects.projects.length})</span>${icon('arrow-right', 'icon--arrow')}</a>
      </div>
    </div>`);
}

function renderRecognition(content, projects) {
  const { recognition } = content;
  const project = projects.projects.find((p) => p.slug === recognition.project);
  const [main, ...carousel] = recognition.images;
  const slides = carousel.length ? carousel : [];
  const shape = resolve('assets/image/shape/shape-2.png');

  render('#recognition-content', html`
    <img class="recognition__shape" src="${esc(shape)}" alt="" width="220" height="220" decoding="async" aria-hidden="true">
    <div class="container recognition__grid">
      <div class="recognition__photos" data-reveal="scale">
        <button type="button" class="recognition__photo" data-rec="0" aria-label="View photo: ${esc(main.caption)}">
          ${img(main.src, { alt: main.alt, sizes: '(min-width: 980px) 640px, 100vw', prefer: 1200 })}
        </button>
        ${slides.length ? `
        <div class="recognition__photo recognition__photo--secondary" data-rec-carousel>
          <div class="recognition__track" style="--slides:${slides.length}">
            ${slides.map((s, i) => `
              <button type="button" class="recognition__slide${i === 0 ? ' is-active' : ''}" data-rec="${i + 1}" aria-label="View photo: ${esc(s.caption)}" aria-hidden="${i === 0 ? 'false' : 'true'}">
                ${img(s.src, { alt: s.alt, sizes: '(min-width: 980px) 300px, 46vw', prefer: 640 })}
              </button>`).join('')}
          </div>
          <div class="recognition__dots" role="tablist" aria-label="Recognition photos">
            ${slides.map((s, i) => `<button type="button" class="recognition__dot${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" aria-label="Show photo ${i + 1}" data-rec-dot="${i}"></button>`).join('')}
          </div>
        </div>` : ''}
        <div class="recognition__seal" aria-hidden="true">
          <svg viewBox="0 0 108 108">
            <defs>
              <path id="seal-path" d="M54 54m-41 0a41 41 0 1 1 82 0a41 41 0 1 1-82 0"/>
            </defs>
            <text>
              <textPath href="#seal-path">Shield of Honour · Govt of Pak · </textPath>
            </text>
          </svg>
          ${icon('award')}
        </div>
      </div>
      <div class="recognition__copy" data-reveal>
        <span class="eyebrow">${esc(recognition.eyebrow)}</span>
        <h2 class="recognition__title">${esc(recognition.title)}</h2>
        <p class="recognition__subtitle">${esc(recognition.subtitle)}</p>
        <div class="recognition__story">${recognition.story.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
        <blockquote class="recognition__quote">${esc(recognition.acknowledgement)}</blockquote>
        ${project ? `<div><a class="btn btn--ghost" href="${esc(projectHref(project.slug))}">Explore the WWF MIS project${icon('arrow-right', 'icon--arrow')}</a></div>` : ''}
      </div>
    </div>`);

  qsa('[data-rec]').forEach((btn) => btn.addEventListener('click', () => {
    openLightbox(recognition.images, Number(btn.dataset.rec), { label: recognition.title, trigger: btn });
  }));

  const carouselRoot = qs('[data-rec-carousel]');
  if (!carouselRoot || slides.length < 2) return;

  const track = carouselRoot.querySelector('.recognition__track');
  const slideEls = qsa('.recognition__slide', carouselRoot);
  const dots = qsa('[data-rec-dot]', carouselRoot);
  let active = 0;
  let timer = null;
  const reduced = prefersReducedMotion();

  const show = (i) => {
    active = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${active * 100}%)`;
    slideEls.forEach((el, n) => {
      el.classList.toggle('is-active', n === active);
      el.setAttribute('aria-hidden', String(n !== active));
    });
    dots.forEach((d, n) => {
      d.classList.toggle('is-active', n === active);
      d.setAttribute('aria-selected', String(n === active));
    });
  };

  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  const start = () => {
    if (reduced || timer) return;
    timer = setInterval(() => show(active + 1), 2000);
  };

  dots.forEach((d) => d.addEventListener('click', () => {
    show(Number(d.dataset.recDot));
    stop();
    start();
  }));

  carouselRoot.addEventListener('pointerenter', stop);
  carouselRoot.addEventListener('pointerleave', start);
  carouselRoot.addEventListener('focusin', stop);
  carouselRoot.addEventListener('focusout', (e) => {
    if (!carouselRoot.contains(e.relatedTarget)) start();
  });
  start();
}

function renderImpact(content) {
  const impact = content.impact;
  const items = content.testimonials || [];
  if (!impact || !items.length) {
    const section = qs('#impact');
    if (section) section.hidden = true;
    return;
  }

  const card = (t, i) => {
    const mark = initials(t.name || t.title);
    const photo = resolve(t.image);
    const body = t.text || t.quote || '';
    return `<article class="impact-card${i === 0 ? ' is-active' : ''}" data-impact-slide="${i}" aria-hidden="${i === 0 ? 'false' : 'true'}">
      <div class="impact-card__media" data-initials="${esc(mark)}">
        <img src="${esc(photo)}" alt="${esc(t.name || '')}" width="420" height="520" loading="lazy" decoding="async" onerror="this.remove()">
        ${t.label ? `<span class="impact-card__badge">${esc(t.label)}</span>` : ''}
      </div>
      <div class="impact-card__content">
        <span class="impact-card__mark" aria-hidden="true">”</span>
        <h3 class="impact-card__title">${esc(t.title || t.name)}</h3>
        <p class="impact-card__subtitle">${esc(t.subtitle || t.role || '')}</p>
        <hr class="impact-card__rule" aria-hidden="true">
        <p class="impact-card__text">${esc(body)}</p>
        <p class="impact-card__byline">${esc(t.name)}</p>
      </div>
    </article>`;
  };

  render('#impact-content', html`
    <div class="container impact__grid">
      <div class="impact__intro" data-reveal>
        <span class="impact__pill">${esc(impact.eyebrow)}</span>
        <h2 class="impact__heading">${esc(impact.title)}</h2>
        ${impact.stat ? `<div class="impact__stat">
          <div class="impact__ring" aria-hidden="true"><span>${esc(impact.stat.value)}</span></div>
          <p class="impact__stat-label">${esc(impact.stat.label)}</p>
        </div>` : ''}
      </div>
      <div class="impact__stage" data-reveal data-impact-root>
        <div class="impact__viewport">
          ${items.map((t, i) => card(t, i)).join('')}
        </div>
        <div class="impact__controls">
          <button type="button" class="impact__arrow" data-impact-prev aria-label="Previous highlight">${icon('chevron-left')}</button>
          <div class="impact__bars" role="tablist" aria-label="Impact highlights">
            ${items.map((_, i) => `<button type="button" class="impact__bar${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" data-impact-dot="${i}" aria-label="Show highlight ${i + 1}"></button>`).join('')}
          </div>
          <button type="button" class="impact__arrow" data-impact-next aria-label="Next highlight">${icon('chevron-right')}</button>
        </div>
      </div>
    </div>`);

  const root = qs('[data-impact-root]');
  const slides = qsa('[data-impact-slide]', root);
  const dots = qsa('[data-impact-dot]', root);
  let active = 0;
  let timer = null;
  const reduced = prefersReducedMotion();

  const show = (i) => {
    active = (i + slides.length) % slides.length;
    slides.forEach((el, n) => {
      el.classList.toggle('is-active', n === active);
      el.setAttribute('aria-hidden', String(n !== active));
    });
    dots.forEach((d, n) => {
      d.classList.toggle('is-active', n === active);
      d.setAttribute('aria-selected', String(n === active));
    });
  };

  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  const start = () => {
    if (reduced || slides.length < 2 || timer) return;
    timer = setInterval(() => show(active + 1), 5500);
  };

  qs('[data-impact-prev]', root)?.addEventListener('click', () => { show(active - 1); stop(); start(); });
  qs('[data-impact-next]', root)?.addEventListener('click', () => { show(active + 1); stop(); start(); });
  dots.forEach((d) => d.addEventListener('click', () => { show(Number(d.dataset.impactDot)); stop(); start(); }));
  root.addEventListener('pointerenter', stop);
  root.addEventListener('pointerleave', start);
  start();
}

function renderEducation(content) {
  const { education } = content;
  render('#education-content', html`
    <div class="container">
      ${sectionHead(education)}
      <div class="edu-grid">
        ${education.items.map((e, i) => `<article class="edu card ticks" data-reveal style="--reveal-delay:${i * 80}">
          <span class="edu__period">${esc(e.period)}</span>
          <h3>${esc(e.degree)}</h3>
          <p class="edu__inst">${esc(e.institution)}</p>
          <span class="tag tag--brass edu__detail">${esc(e.detail)}</span>
        </article>`).join('')}
      </div>
      <p class="edu__refs" data-reveal>${esc(education.references)}</p>
    </div>`);
}

function renderBlogTeaser(content, blog) {
  const section = qs('#writing');
  const posts = [...(blog.posts || [])].filter((p) => p.featured).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 3);
  if (!posts.length) {
    section.hidden = true;
    return;
  }
  section.hidden = false;
  render('#writing-content', html`
    <div class="container">
      ${sectionHead(content.blog)}
      <div class="posts-grid" data-blog-teaser>${posts.map((p) => postCard(p)).join('')}</div>
      <div class="work__more"><a class="btn btn--ghost" href="${esc(resolve(content.blog.cta.href))}">${esc(content.blog.cta.label)}${icon('arrow-right', 'icon--arrow')}</a></div>
    </div>`);
  bindPostCards(qs('[data-blog-teaser]'), blog.posts);
}

function renderContact(content, settings) {
  const { contact, profile, socials } = content;
  const c = contact.composer;
  const max = settings.contact?.composer?.messageMaxLength || 2000;

  render('#contact-content', html`
    <div class="blueprint" aria-hidden="true"></div>
    <div class="container contact__grid">
      <div data-reveal>
        <span class="eyebrow">${esc(contact.eyebrow)}</span>
        <h2 class="contact__title" style="margin-top:1rem">${esc(contact.title)}</h2>
        <p class="contact__text">${esc(contact.text)}</p>
        <ul class="contact__list">
          <li class="contact-item card">
            <span class="contact-item__icon">${icon('mail')}</span>
            <span class="contact-item__body"><span class="contact-item__label">Email</span><a class="contact-item__value" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></span>
            <button type="button" class="icon-btn" data-copy="${esc(profile.email)}" data-copy-label="Email" aria-label="Copy email">${icon('copy')}</button>
          </li>
          <li class="contact-item card">
            <span class="contact-item__icon">${icon('phone')}</span>
            <span class="contact-item__body"><span class="contact-item__label">Phone</span><a class="contact-item__value" href="tel:${esc(profile.phoneHref)}">${esc(profile.phone)}</a></span>
            <button type="button" class="icon-btn" data-copy="${esc(profile.phoneHref)}" data-copy-label="Phone number" aria-label="Copy phone number">${icon('copy')}</button>
          </li>
          <li class="contact-item card">
            <span class="contact-item__icon">${icon('whatsapp')}</span>
            <span class="contact-item__body"><span class="contact-item__label">WhatsApp</span><a class="contact-item__value" href="https://wa.me/${esc(profile.phoneHref.replace('+', ''))}" target="_blank" rel="noopener noreferrer">${esc(profile.phone)}</a></span>
          </li>
          <li class="contact-item card">
            <span class="contact-item__icon">${icon('map-pin')}</span>
            <span class="contact-item__body"><span class="contact-item__label">Location</span><span class="contact-item__value">${esc(profile.location.label)}</span></span>
          </li>
          <li class="contact-item card">
            <span class="contact-item__icon">${icon('clock')}</span>
            <span class="contact-item__body"><span class="contact-item__label">Availability</span><span class="contact-item__value">${esc(profile.collaboration)} · ${esc(profile.workingHours)}</span></span>
          </li>
        </ul>
        <ul class="socials" aria-label="Social profiles">
          ${socials.map((s) => `<li><a class="icon-btn" href="${esc(s.url)}"${externalAttrs(s.url)} aria-label="${esc(s.label)} (${esc(s.handle)})" title="${esc(s.label)}">${icon(s.id)}</a></li>`).join('')}
        </ul>
        <div class="contact__cta">
          <a class="btn btn--primary" href="${esc(resolve(profile.cv))}" download="${esc(profile.cvFileName)}" data-magnetic>${icon('download', 'icon--download')}${esc(profile.cvLabel)}</a>
          <a class="btn btn--ghost" href="mailto:${esc(profile.email)}">${icon('mail')}<span class="contact__email-full">Email me directly</span><span class="contact__email-short">Email me</span></a>
        </div>
      </div>
      <form class="composer card ticks" id="composer" novalidate data-reveal>
        <h3>${esc(c.title)}</h3>
        <div class="composer__row">
          <div class="field"><label for="cf-name">${esc(c.fields.name)}</label><input class="input" id="cf-name" name="name" autocomplete="name" required aria-describedby="cf-name-err"><p class="field__error" id="cf-name-err" hidden></p></div>
          <div class="field"><label for="cf-email">${esc(c.fields.email)}</label><input class="input" id="cf-email" name="email" type="email" autocomplete="email" required aria-describedby="cf-email-err"><p class="field__error" id="cf-email-err" hidden></p></div>
        </div>
        <div class="field"><label for="cf-subject">${esc(c.fields.subject)} <span class="text-muted">(optional)</span></label><input class="input" id="cf-subject" name="subject"></div>
        <div class="field">
          <label for="cf-message">${esc(c.fields.message)}</label>
          <textarea class="textarea" id="cf-message" name="message" required aria-describedby="cf-message-err cf-message-count"></textarea>
          <p class="field__error" id="cf-message-err" hidden></p>
          <p class="field__hint" id="cf-message-count" data-counter>0 / ${max}</p>
        </div>
        <button type="submit" class="btn btn--primary btn--block">${icon('mail')}${esc(c.submit)}</button>
        <p class="composer__note">${esc(c.note)}</p>
      </form>
    </div>`);

  initComposer(qs('#composer'), {
    to: profile.email,
    subjectMax: settings.contact?.composer?.subjectMaxLength,
    messageMax: max
  });
}

function renderHire(content) {
  const hire = content.hire;
  if (!hire) return;
  const shape = resolve('assets/image/shape/shape-3.png');
  const sparkle = resolve('assets/image/shape/shape-1.png');
  render('#hire-content', html`
    <div class="container">
      <div class="hire__panel" data-reveal>
        <img class="hire__shape" src="${esc(shape)}" alt="" width="280" height="280" decoding="async" aria-hidden="true">
        <img class="hire__sparkle" src="${esc(sparkle)}" alt="" width="120" height="120" decoding="async" aria-hidden="true">
        <div class="hire__copy">
          <span class="eyebrow">${esc(hire.eyebrow)}</span>
          <h2 class="hire__title">${esc(hire.title)}</h2>
          <p class="hire__text">${esc(hire.text)}</p>
          <div class="hire__actions">
            <a class="btn btn--primary" href="${esc(resolve(hire.ctaPrimary.href))}" data-magnetic>${esc(hire.ctaPrimary.label)}${icon('arrow-right', 'icon--arrow')}</a>
          </div>
        </div>
      </div>
    </div>`);
}

export function renderHome({ content, projects, blog, settings }) {
  renderHero(content, projects, settings);
  renderMarquee(content);
  renderAbout(content);
  renderExpertise(content);
  renderServices(content);
  renderSkills(content);
  renderExperience(content, projects);
  renderWork(content, projects);
  renderRecognition(content, projects);
  renderImpact(content);
  renderEducation(content);
  renderBlogTeaser(content, blog);
  renderHire(content);
  renderContact(content, settings);
}
