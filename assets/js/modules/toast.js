// Lightweight, accessible toast notifications.
import { esc, qs } from './dom.js?v=2.0.14';

function region() {
  let el = qs('.toast-region');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast-region';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.append(el);
  }
  return el;
}

/**
 * @param {string} message
 * @param {{ title?: string, tone?: 'info'|'success'|'warning', duration?: number, actions?: {label: string, primary?: boolean, onClick: Function}[], id?: string }} options
 */
export function showToast(message, { title = '', tone = 'info', duration = 4200, actions = [], id = '' } = {}) {
  const host = region();
  if (id) host.querySelector(`[data-toast-id="${id}"]`)?.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast--${tone}`;
  if (id) toast.dataset.toastId = id;
  toast.innerHTML = `
    <span class="toast__dot" aria-hidden="true"></span>
    <p class="toast__text">${title ? `<strong>${esc(title)}</strong>` : ''}${esc(message)}</p>
    ${actions.length ? `<div class="toast__actions">${actions.map((a, i) => `<button type="button" class="btn btn--sm ${a.primary ? 'btn--primary' : 'btn--ghost'}" data-i="${i}">${esc(a.label)}</button>`).join('')}</div>` : ''}`;

  let timer;
  const dismiss = () => {
    clearTimeout(timer);
    toast.classList.add('is-leaving');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
    setTimeout(() => toast.remove(), 400);
  };

  toast.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-i]');
    if (!btn) return;
    actions[Number(btn.dataset.i)]?.onClick?.();
    dismiss();
  });

  host.append(toast);
  if (duration > 0) {
    timer = setTimeout(dismiss, duration);
    toast.addEventListener('pointerenter', () => clearTimeout(timer));
    toast.addEventListener('pointerleave', () => { timer = setTimeout(dismiss, 2000); });
  }
  return { dismiss };
}
