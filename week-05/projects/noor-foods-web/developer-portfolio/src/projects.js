import projects from '../data/project-catalog.json';
import { filterProjects } from './content-utils.js';
import { asset, esc, external, tags } from './html.js';

const categories = ['All', 'Frontend', 'Backend', 'Full-Stack', 'AI and Automation'];

function blueprint(schema = false) {
  const nodes = schema ? ['Customers','Orders','Order items','Products'] : ['HTTP request','FastAPI router','SQLModel','PostgreSQL'];
  return `<figure class="pf-blueprint"><figcaption>${schema ? 'Entity relationships' : 'Request architecture'}</figcaption><ol class="pf-nodes">${nodes.map((node, index) => `<li><span class="pf-node-symbol" aria-hidden="true">${['{ }','⌘','▤','▥'][index]}</span>${node}</li>`).join('')}</ol><small>${schema ? 'An order contains line items linked to individual products.' : 'Products · Categories · Orders'}</small></figure>`;
}

function featured(project) {
  const shot = project.screenshots?.[0];
  const media = shot ? `<div class="pf-screen"><img src="${esc(asset(shot.src))}" alt="${esc(shot.alt)}" width="1280" height="800" loading="lazy"></div>` : project.id === 'noor-foods-api' ? blueprint() : '';
  return `<article class="pf-feature">${media}<div class="pf-feature-body"><div class="pf-meta">${esc(project.category)} development</div><h3>${esc(project.title)}</h3><p>${esc(project.description)}</p>${tags(project.technologies)}<button class="pf-case-btn" type="button" data-project="${esc(project.id)}" aria-label="Read case study for ${esc(project.title)}">Read case study <span aria-hidden="true">↗</span></button></div></article>`;
}

export function projectSection() {
  return `<section class="pf-section wrap" id="projects" aria-labelledby="projects-heading"><div class="pf-section-head"><div><p class="pf-kicker">Work / Portfolio</p><h2 id="projects-heading">Selected work<span>.</span></h2></div><a class="text-link" href="#project-index">All projects <span aria-hidden="true">↓</span></a></div><div class="pf-features">${projects.filter(p => p.featured).map(featured).join('')}</div>
  <div id="project-index" class="pf-index"><div class="pf-index-head"><h3>Project index</h3><div class="pf-filters" role="group" aria-label="Filter projects">${categories.map((category, index) => `<button type="button" data-filter="${esc(category)}" aria-pressed="${index === 0}">${category === 'AI and Automation' ? 'AI and Automation' : category}</button>`).join('')}</div></div><div id="catalogue-results"></div><p class="pf-sr" id="filter-status" role="status"></p></div></section>
  <dialog id="project-dialog" class="pf-dialog" aria-labelledby="case-title"><div class="pf-dialog-head"><span class="pf-meta">Project case study</span><button type="button" class="pf-close" data-close aria-label="Close case study">×</button></div><div id="case-content"></div></dialog>`;
}

function detail(label, copy) {
  return copy ? `<div><h3>${esc(label)}</h3><p>${esc(copy)}</p></div>` : '';
}

function gallery(project) {
  const shots = project.screenshots || [];
  if (!shots.length && project.id !== 'noor-foods-api') return '';
  const labels = shots.length ? shots.map(shot => shot.caption) : ['Request architecture','Entity relationships'];
  return `<div class="pf-gallery"><div class="pf-gallery-controls" role="group" aria-label="Case study views">${labels.map((label,i) => `<button type="button" data-view="${i}" aria-pressed="${i === 0}">${esc(label)}</button>`).join('')}</div>${labels.map((label,i) => `<div data-panel="${i}" ${i ? 'hidden' : ''}>${shots.length ? `<figure><img src="${esc(asset(shots[i].src))}" alt="${esc(shots[i].alt)}"><figcaption>${esc(label)}</figcaption></figure>` : blueprint(i > 0)}</div>`).join('')}</div>`;
}

function caseStudy(project) {
  const endpoints = project.endpoints?.length ? `<h3>API surface</h3><div class="pf-table-wrap"><table><caption class="pf-sr">Implemented endpoints</caption><thead><tr><th>Method</th><th>Route</th><th>Purpose</th></tr></thead><tbody>${project.endpoints.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
  const example = project.example?.length ? `<h3>Example missing-record response</h3><pre>${esc(project.example.join('\n'))}</pre>` : '';
  return `<p class="pf-kicker">${esc(project.category)} / ${esc(project.status)}</p><h2 id="case-title">${esc(project.title)}</h2><p class="pf-lede">${esc(project.description)}</p>${tags(project.technologies)}${gallery(project)}<div class="pf-case-copy">${detail('Problem',project.problem)}${detail('Architecture & implementation',project.solution)}<div><h3>Features</h3><ul>${project.features.map(feature => `<li>${esc(feature)}</li>`).join('')}</ul></div>${detail('Engineering challenge',project.challenge)}${detail('Validation',project.validation)}${detail('Design takeaway',project.lesson)}${detail('Future improvements',project.future)}</div>${endpoints}${example}<div class="pf-links">${external('View source',project.githubUrl)}${external('Live demo',project.liveUrl)}${external('Documentation',project.documentationUrl)}</div>`;
}

export function bindProjects(root) {
  const results = root.querySelector('#catalogue-results');
  const dialog = root.querySelector('#project-dialog');
  function renderList(category) {
    const matches = filterProjects(projects, category);
    results.innerHTML = matches.length ? matches.map(project => `<button type="button" class="pf-row" data-project="${esc(project.id)}"><span>${esc(project.title)}</span><span class="pf-meta">${esc(project.category)}</span><span aria-hidden="true">↗</span></button>`).join('') : '<p class="pf-empty">No published projects in this category yet.</p>';
    root.querySelector('#filter-status').textContent = `${matches.length} projects shown.`;
  }
  renderList('All');
  function openCase(project) {
    dialog.querySelector('#case-content').innerHTML = caseStudy(project);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector('[data-close]').focus();
  }
  function openDeepLink() {
    const prefix = '#project/';
    if (!location.hash.startsWith(prefix)) {
      if (dialog.open) dialog.close();
      return;
    }
    const project = projects.find(item => item.id === location.hash.slice(prefix.length));
    if (project) openCase(project);
    else location.replace('#project-index');
  }
  window.addEventListener('hashchange', openDeepLink);
  dialog.addEventListener('close', () => {
    if (location.hash.startsWith('#project/')) {
      history.replaceState(null, '', '#project-index');
      root.querySelector('#project-index').scrollIntoView();
      root.querySelector('[data-filter][aria-pressed="true"]').focus({ preventScroll: true });
    }
  });
  openDeepLink();
  root.querySelector('#projects').addEventListener('click', event => {
    const filter = event.target.closest('[data-filter]');
    if (filter) {
      root.querySelectorAll('[data-filter]').forEach(control => control.setAttribute('aria-pressed', String(control === filter)));
      renderList(filter.dataset.filter);
    }
    const trigger = event.target.closest('[data-project]');
    const project = trigger && projects.find(item => item.id === trigger.dataset.project);
    if (project) openCase(project);
  });
  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-close]')) dialog.close();
    if (event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    }
    const view = event.target.closest('[data-view]');
    if (!view) return;
    dialog.querySelectorAll('[data-view]').forEach(control => control.setAttribute('aria-pressed', String(control === view)));
    dialog.querySelectorAll('[data-panel]').forEach(panel => { panel.hidden = panel.dataset.panel !== view.dataset.view; });
  });
}
