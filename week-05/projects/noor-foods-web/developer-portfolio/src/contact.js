import profile from '../data/profile.json';
import { esc, external } from './html.js';
import { buildMailto, safeUrl, validateContact } from './content-utils.js';

function formspreeEndpoint() {
  const url = safeUrl(import.meta.env.VITE_CONTACT_ENDPOINT);
  return /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(url) ? url : '';
}
const fields = [
  { name: 'name', label: 'Full name', auto: 'name', max: 120 },
  { name: 'email', label: 'Email', auto: 'email', max: 254 },
  { name: 'subject', label: 'Subject', max: 200 },
  { name: 'message', label: 'Message', max: 4000 },
];

export function contactSection() {
  const endpoint = formspreeEndpoint();
  const formFields = fields.map(({ name, label, auto, max }) => {
    const common = `name="${name}" id="contact-${name}" required maxlength="${max}" aria-describedby="error-${name}"`;
    const field = name === 'message' ? `<textarea ${common} rows="4"></textarea>` : `<input ${common} type="${name === 'email' ? 'email' : 'text'}"${auto ? ` autocomplete="${auto}"` : ''}>`;
    return `<div class="pf-field pf-field-${name}"><label for="contact-${name}">${label}</label>${field}<small id="error-${name}"></small></div>`;
  }).join('');
  return `<section class="pf-band" id="contact"><div class="wrap pf-section pf-contact"><div><p class="pf-kicker">Contact</p><h2>Get in touch<span>.</span></h2><p class="pf-lede">Have a role, project or technical question in mind? I’d like to hear about it.</p><div class="pf-email"><a class="text-link" href="mailto:${esc(profile.Email)}">${esc(profile.Email)}</a><button type="button" id="copy-email">Copy email</button></div><p id="copy-status" role="status"></p><div class="pf-links">${external('LinkedIn',profile.LinkedIn)}${external('GitHub',profile.GitHub)}</div><p class="pf-meta">Rawalpindi, Pakistan</p></div><form id="contact-form" novalidate><div class="pf-form-grid">${formFields}</div><p class="pf-form-hint">${endpoint ? 'All fields are required.' : 'All fields are required. Your email app opens with a draft for you to review and send.'}</p><button class="pf-submit" type="submit">${endpoint ? 'Send message' : 'Open email draft'}</button><p id="contact-status" role="status"></p></form></div></section>`;
}

export function bindContact(root) {
  const form = root.querySelector('#contact-form');
  const status = root.querySelector('#contact-status');
  const endpoint = formspreeEndpoint();
  const button = form.querySelector('[type="submit"]');
  function fieldError(name, message) {
    const field = form.elements.namedItem(name);
    field.setAttribute('aria-invalid',String(Boolean(message)));
    form.querySelector(`#error-${name}`).textContent = message || '';
  }
  form.addEventListener('input', event => {
    if (event.target.hasAttribute('aria-invalid')) fieldError(event.target.name,'');
    status.textContent = '';
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    const data = Object.fromEntries(new FormData(form));
    const errors = validateContact(data);
    fields.forEach(({ name }) => fieldError(name, errors[name]));
    const first = Object.keys(errors)[0];
    if (first) {
      status.textContent = 'Please check the highlighted fields.';
      form.elements.namedItem(first).focus();
      return;
    }
    const draft = buildMailto(profile.Email,data);
    if (!endpoint) {
      status.textContent = 'Review and send the draft in your email app.';
      window.location.href = draft;
      return;
    }
    button.disabled = true;
    status.textContent = 'Sending your message…';
    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json','Content-Type':'application/json' }, body: JSON.stringify(data), signal: AbortSignal.timeout(15000) });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error('Submission failed');
      form.reset();
      status.textContent = 'Your message was accepted. Thanks for getting in touch.';
    } catch {
      status.textContent = 'The message service could not confirm delivery. ';
      const link = document.createElement('a');
      link.href = draft;
      link.textContent = 'Open an email draft instead.';
      status.append(link);
    } finally {
      button.disabled = false;
    }
  });
  root.querySelector('#copy-email').addEventListener('click', async () => {
    const feedback = root.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText(profile.Email);
      feedback.textContent = 'Email address copied.';
    } catch {
      feedback.textContent = `Select and copy this address: ${profile.Email}`;
    }
  });
}
