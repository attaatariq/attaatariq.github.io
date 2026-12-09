// Copy-to-clipboard for contact details and the mailto message composer.
import { qs, qsa } from './dom.js?v=2.0.15';
import { icon } from './icons.js?v=2.0.15';
import { showToast } from './toast.js?v=2.0.15';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

export function initCopyButtons(scope = document) {
  scope.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-copy]');
    if (!btn) return;
    const ok = await copyText(btn.dataset.copy);
    if (ok) {
      const original = btn.innerHTML;
      btn.innerHTML = icon('check');
      btn.setAttribute('aria-label', 'Copied');
      showToast(`${btn.dataset.copyLabel || 'Text'} copied to clipboard.`, { tone: 'success', duration: 2600 });
      setTimeout(() => {
        btn.innerHTML = original;
        btn.setAttribute('aria-label', `Copy ${btn.dataset.copyLabel || ''}`.trim());
      }, 1800);
    } else {
      showToast('Copying is not available in this browser.', { tone: 'warning' });
    }
  });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initComposer(form, { to, subjectMax = 160, messageMax = 2000 } = {}) {
  if (!form) return;
  const fields = {
    name: qs('[name="name"]', form),
    email: qs('[name="email"]', form),
    subject: qs('[name="subject"]', form),
    message: qs('[name="message"]', form)
  };
  fields.subject.maxLength = subjectMax;
  fields.message.maxLength = messageMax;
  const counter = qs('[data-counter]', form);

  const setError = (input, message) => {
    const field = input.closest('.field');
    const err = qs('.field__error', field);
    if (message) {
      field.dataset.invalid = '';
      input.setAttribute('aria-invalid', 'true');
      err.textContent = message;
      err.hidden = false;
    } else {
      delete field.dataset.invalid;
      input.removeAttribute('aria-invalid');
      err.hidden = true;
    }
  };

  const validate = () => {
    let first = null;
    const check = (input, msg) => {
      setError(input, msg);
      if (msg && !first) first = input;
    };
    check(fields.name, fields.name.value.trim() ? '' : 'Please enter your name.');
    check(fields.email, EMAIL_RE.test(fields.email.value.trim()) ? '' : 'Please enter a valid email address.');
    check(fields.message, fields.message.value.trim().length >= 10 ? '' : 'Please write a short message (at least 10 characters).');
    return first;
  };

  fields.message.addEventListener('input', () => {
    if (counter) counter.textContent = `${fields.message.value.length} / ${messageMax}`;
  });
  qsa('input, textarea', form).forEach((input) => input.addEventListener('blur', () => {
    if (input.closest('.field')?.hasAttribute('data-invalid')) validate();
  }));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const invalid = validate();
    if (invalid) {
      invalid.focus();
      return;
    }
    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const subject = fields.subject.value.trim() || `Hello from ${name}`;
    const body = `${fields.message.value.trim()}\n\n— ${name}\n${email}`;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    showToast('Your email app should open with the message ready to send.', { title: 'Message prepared', tone: 'success', duration: 5000 });
  });
}
