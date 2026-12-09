// Accessible modal dialogs built on the native <dialog> element:
// focus trapping and Escape come from showModal(); this adds animated close,
// backdrop-click close, scroll locking and focus return.
import { icon } from './icons.js?v=2.0.12';
import { prefersReducedMotion } from './dom.js?v=2.0.12';

const openStack = [];

function lockScroll() {
  const gap = window.innerWidth - document.documentElement.clientWidth;
  document.body.style.paddingRight = gap > 0 ? `${gap}px` : '';
  document.body.classList.add('is-locked');
}

function unlockScroll() {
  if (openStack.length) return;
  document.body.classList.remove('is-locked');
  document.body.style.paddingRight = '';
}

/**
 * Creates a reusable dialog.
 * @param {{ id: string, label?: string, className?: string, onClose?: Function }} options
 */
export function createDialog({ id, label = '', className = '', onClose } = {}) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('dialog');
    el.id = id;
    el.className = `dialog ${className}`.trim();
    el.setAttribute('aria-modal', 'true');
    if (label) el.setAttribute('aria-label', label);
    document.body.append(el);
  }

  let returnFocus = null;
  let closing = false;

  const finishClose = () => {
    el.classList.remove('is-closing');
    if (el.open) el.close();
    closing = false;
    const idx = openStack.indexOf(api);
    if (idx > -1) openStack.splice(idx, 1);
    unlockScroll();
    if (returnFocus && document.contains(returnFocus)) returnFocus.focus({ preventScroll: true });
    onClose?.();
  };

  const api = {
    el,
    get isOpen() {
      return el.open;
    },
    setContent(markup, { labelledBy } = {}) {
      el.innerHTML = `<button type="button" class="icon-btn dialog__close" data-dialog-close aria-label="Close dialog">${icon('close')}</button>${markup}`;
      if (labelledBy) {
        el.setAttribute('aria-labelledby', labelledBy);
        el.removeAttribute('aria-label');
      }
    },
    open(trigger) {
      returnFocus = trigger || document.activeElement;
      if (el.open) return;
      el.showModal();
      openStack.push(api);
      lockScroll();
      const scroller = el.querySelector('.dialog__scroll');
      if (scroller) scroller.scrollTop = 0;
      // Focus the dialog itself so screen readers announce it, without jumping to the close button.
      el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    },
    close() {
      if (!el.open || closing) return;
      closing = true;
      if (prefersReducedMotion()) {
        finishClose();
        return;
      }
      el.classList.add('is-closing');
      el.addEventListener('animationend', finishClose, { once: true });
      setTimeout(() => closing && finishClose(), 400);
    }
  };

  el.addEventListener('cancel', (event) => {
    event.preventDefault();
    api.close();
  });

  el.addEventListener('click', (event) => {
    if (event.target.closest('[data-dialog-close]')) {
      api.close();
      return;
    }
    // A click on the <dialog> element itself (not its children) is a backdrop click.
    if (event.target === el) {
      const r = el.getBoundingClientRect();
      const inside = event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom;
      if (!inside || el.classList.contains('lightbox')) api.close();
    }
  });

  return api;
}
