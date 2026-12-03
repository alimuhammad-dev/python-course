import './content.css';
import profile from '../data/profile.json';
import skills from '../data/skills.json';
import experience from '../data/experience.json';
import education from '../data/education.json';
import training from '../data/learning.json';
import certifications from '../data/certifications.json';
import { projectSection, bindProjects } from './projects.js';
import { contactSection, bindContact } from './contact.js';
import { asset, esc, external, tags } from './html.js';

function aboutSection() {
  return `<section id="about" class="pf-band"><div class="wrap pf-section pf-split"><div><p class="pf-kicker">About me</p><h2>Behind the work<span>.</span></h2></div><div class="pf-prose"><p class="pf-lede">I’m Ali, a software engineering graduate in Rawalpindi. I started on the frontend, translating Figma designs into React interfaces for real applications.</p><p>Working with live data made me curious about the other side of the request. Through Edversity, I’m building Python services, modeling relationships in PostgreSQL and connecting the two with FastAPI.</p><p>My next step is full-stack engineering, with a focus on AI features I can test against a real user’s needs.</p></div></div></section>`;
}

function skillsSection() {
  return `<section id="skills" class="pf-section wrap"><p class="pf-kicker">Technical skills</p><h2>Engineering toolkit<span>.</span></h2><div class="pf-skills">${skills.map(group => `<details><summary><span>${esc(group.category)}</span><small>${esc(group.status)}</small></summary>${tags(group.skills)}</details>`).join('')}</div></section>`;
}

function trainingSection() {
  return `<section id="training" class="pf-band"><div class="pf-section wrap pf-split"><div><p class="pf-kicker">Edversity / In progress</p><h2>Forward Deployed Engineer<span>.</span></h2><p class="pf-intro">A twelve-week program connecting software engineering, applied AI and delivery against a client brief.</p>${external('Official curriculum','https://fde-program.edversity.ai/')}</div><div class="pf-modules">${training.map(week => `<details><summary><span class="pf-week">W${String(week.week).padStart(2,'0')}</span><span>${esc(week.topic)}</span><small>${esc(week.status)}</small></summary><div><p>${esc(week.objective)}</p>${week.exercise ? `<p><strong>Practice</strong> · ${esc(week.exercise)}</p>` : ''}</div></details>`).join('')}</div></div></section>`;
}

function credentials() {
  if (!certifications.length) return '';
  return `<section class="pf-credentials"><h3>Certifications</h3>${certifications.map((item,i) => `<article><h4>${esc(item.title)}</h4><p>${[item.issuer,item.issueDate,item.status].filter(Boolean).map(esc).join(' · ')}</p>${external('Verify credential',item.verificationUrl)}${asset(item.image || '') ? `<button type="button" data-cert="${i}">Preview certificate</button><dialog class="pf-dialog" aria-label="${esc(item.title)}" id="certificate-${i}"><button type="button" class="pf-close" data-close>Close</button><img src="${esc(asset(item.image))}" alt="${esc(item.title)} certificate"></dialog>` : ''}</article>`).join('')}</section>`;
}

function journeySection() {
  return `<section id="journey" class="pf-section wrap"><p class="pf-kicker">Professional journey</p><h2>Experience & education<span>.</span></h2><div class="pf-journey"><div><h3 class="pf-minititle">Professional experience</h3>${experience.map(job => `<article class="pf-job"><p class="pf-meta">${esc(job.duration)}</p><h4>${esc(job.role)}</h4><p class="pf-company">${esc(job.company)} · ${esc(job.location)}</p><ul>${job.responsibilities.slice(0,3).map(line => `<li>${esc(line)}</li>`).join('')}</ul>${tags(job.technologies)}</article>`).join('')}</div><div><h3 class="pf-minititle">Education</h3>${education.map(degree => `<article class="pf-degree"><p class="pf-meta">${esc(degree.Graduation)}</p><h4>${esc(degree.Education)}</h4><p>${esc(degree.University)}</p></article>`).join('')}<h3 class="pf-minititle">Direction</h3><ol class="pf-path"><li><strong>Frontend development</strong><p>Applied in two internships.</p></li><li><strong>Backend engineering</strong><p>In progress through API and database projects.</p></li><li><strong>Full-stack and applied AI</strong><p>Future focus through Edversity’s retrieval and delivery modules.</p></li></ol>${credentials()}</div></div></section>`;
}

function githubSection() {
  return `<section id="activity" class="wrap pf-section pf-split pf-activity"><div><p class="pf-kicker">Technical activity</p><h2>On GitHub<span>.</span></h2>${external('@alimuhammad-dev',profile.GitHub)}</div><div class="pf-repos">${[['python-course','Python','Python exercises, HTTP requests and API development.'],['food-menu-items','JavaScript','Product listings and shared cart state in React.'],['browser-extension-manager-ui-','HTML','Extension filters, toggles and responsive layout.']].map(([repo,language,summary])=>`<article><div>${external(repo,profile.GitHub+'/'+repo)}<span class="pf-meta">${language}</span></div><p>${summary}</p></article>`).join('')}</div></section>`;
}

export function renderContent() {
  const root = document.querySelector('#content');
  root.innerHTML = [projectSection(),aboutSection(),skillsSection(),trainingSection(),journeySection(),githubSection(),contactSection()].join('');
  bindProjects(root);
  bindContact(root);
  root.querySelectorAll('[data-cert]').forEach(button => {
    const dialog = root.querySelector(`#certificate-${button.dataset.cert}`);
    button.addEventListener('click',() => dialog.showModal());
    dialog.querySelector('[data-close]').addEventListener('click',() => dialog.close());
  });
}
