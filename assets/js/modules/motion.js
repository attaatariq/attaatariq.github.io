// Motion and micro-interactions: scroll reveals, counters, parallax,
// pointer spotlight, card tilt, magnetic buttons and the hero word rotator.
// Everything here is skipped when the visitor prefers reduced motion.
import { qsa, prefersReducedMotion, finePointer } from './dom.js?v=2.0.15';

let revealObserver;

export function observeReveals(scope = document) {
  const items = qsa('[data-reveal]:not(.is-visible)', scope);
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  revealObserver ||= new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach((el) => revealObserver.observe(el));
}

export function initCounters(scope = document, duration = 1600) {
  const items = qsa('[data-count]', scope);
  const run = (el) => {
    const target = Number(el.dataset.count);
    if (prefersReducedMotion() || !Number.isFinite(target)) {
      el.textContent = String(target);
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (!('IntersectionObserver' in window)) {
    items.forEach(run);
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        run(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.6 });
  items.forEach((el) => io.observe(el));
}

export function initParallax() {
  const items = qsa('[data-parallax]');
  if (!items.length || prefersReducedMotion()) return;
  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;
    items.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) return;
      const speed = Number(el.dataset.parallax) || 0.1;
      const offset = (rect.top + rect.height / 2 - vh / 2) * -speed;
      el.style.setProperty('--parallax', `${offset.toFixed(1)}px`);
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
}

export function initPointerEffects() {
  if (!finePointer()) return;
  const reduced = prefersReducedMotion();

  document.addEventListener('pointermove', (event) => {
    const spot = event.target.closest?.('.spotlight, [data-spotlight]');
    if (spot) {
      const r = spot.getBoundingClientRect();
      spot.style.setProperty('--mx', `${event.clientX - r.left}px`);
      spot.style.setProperty('--my', `${event.clientY - r.top}px`);
    }
    if (reduced) return;

    const tilt = event.target.closest?.('[data-tilt]');
    if (tilt) {
      const r = tilt.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width - 0.5;
      const y = (event.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = `perspective(1100px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-3px)`;
    }

    const mag = event.target.closest?.('[data-magnetic]');
    if (mag) {
      const r = mag.getBoundingClientRect();
      const x = event.clientX - (r.left + r.width / 2);
      const y = event.clientY - (r.top + r.height / 2);
      mag.style.transform = `translate(${(x * 0.18).toFixed(1)}px, ${(y * 0.25).toFixed(1)}px)`;
    }
  }, { passive: true });

  document.addEventListener('pointerout', (event) => {
    const tilt = event.target.closest?.('[data-tilt]');
    if (tilt && !tilt.contains(event.relatedTarget)) tilt.style.transform = '';
    const mag = event.target.closest?.('[data-magnetic]');
    if (mag && !mag.contains(event.relatedTarget)) mag.style.transform = '';
  });
}

/** Pauses decorative ambient animations while their host is off-screen or the tab is hidden. */
export function initAmbientMotion(scope = document) {
  const items = qsa('[data-ambient]', scope);
  if (!items.length) return;

  const syncHidden = () => document.documentElement.classList.toggle('is-hidden', document.hidden);
  document.addEventListener('visibilitychange', syncHidden);
  syncHidden();

  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle('is-offscreen', !entry.isIntersecting));
  }, { rootMargin: '10% 0px' });
  items.forEach((el) => {
    if (el.dataset.ambientBound) return;
    el.dataset.ambientBound = 'true';
    io.observe(el);
  });
}

export function initRotator(el, interval = 2800) {
  if (!el) return;
  const words = qsa('.rotator__word', el);
  if (words.length < 2 || prefersReducedMotion()) return;
  let i = 0;
  let timer;
  const step = () => {
    const current = words[i];
    i = (i + 1) % words.length;
    const nextWord = words[i];
    current.classList.remove('is-active');
    current.classList.add('is-leaving');
    nextWord.classList.remove('is-leaving');
    nextWord.classList.add('is-active');
    setTimeout(() => current.classList.remove('is-leaving'), 700);
  };
  const start = () => { timer = setInterval(step, interval); };
  const stop = () => clearInterval(timer);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
}
