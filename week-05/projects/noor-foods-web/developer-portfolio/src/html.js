import { safeUrl } from './content-utils.js';

const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = value => String(value ?? '').replace(/[&<>"']/g, character => escapes[character]);
export function external(label, href, className = 'text-link') {
  const url = safeUrl(href);
  return url ? `<a class="${className}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span aria-hidden="true"> ↗</span></a>` : '';
}
export const tags = values => `<ul class="pf-tags" aria-label="Technologies">${values.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`;
export function asset(value) {
  if (!/^assets\/[a-zA-Z0-9_./-]+$/.test(value) || value.includes('..')) return '';
  return import.meta.env.BASE_URL + value;
}
