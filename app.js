import { RESUME_DATA } from './data.js';
import { initStickmanArena } from './arena.js';
import { startEpicFight } from './epic-fight.js';

const SECTIONS = ['summary', 'experience', 'projects', 'skills', 'contact'];

const stageEl = document.getElementById('resume-stage');
const counterEl = document.getElementById('page-counter');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const modalEl = document.getElementById('project-modal');
const modalBodyEl = document.getElementById('modal-body');
const toastEl = document.getElementById('toast');
const realFightBtn = document.getElementById('real-fight-btn');
const epicOverlayEl = document.getElementById('epic-overlay');
const epicCanvasEl = document.getElementById('epic-canvas');
const epicMuteBtn = document.getElementById('epic-mute-btn');
const epicExitBtn = document.getElementById('epic-exit-btn');

let activeEpicFight = null;

const state = {
  section: 'summary',
  expIdx: 0,
  projectFilter: 'ALL',
  skillsTab: 'stack',
};

function esc(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/* ==========================================================================
   Clean Professional Resume Views
   ========================================================================== */
function renderSummary() {
  const { player } = RESUME_DATA;
  return `
    <section class="view">
      <div class="summary-grid">
        <aside class="n-card summary-rail">
          <div>
            <div class="n-card__bar">
              <span>PROFILE</span>
              <span>■</span>
            </div>
            <div class="meta-row">
              <span class="meta-k">ROLE</span>
              <span class="meta-v">FullStack Developer</span>
            </div>
            <div class="meta-row">
              <span class="meta-k">COMPANY</span>
              <span class="meta-v">Sapiens (R&amp;D)</span>
            </div>
            <div class="meta-row">
              <span class="meta-k">LOCATION</span>
              <span class="meta-v">Bengaluru, India</span>
            </div>
            <div class="meta-row">
              <span class="meta-k">EDUCATION</span>
              <span class="meta-v">B.Tech CSE · VIT</span>
            </div>
          </div>

          <ul class="tags" aria-label="Core technologies">
            <li class="tag">Next.js</li>
            <li class="tag">React</li>
            <li class="tag">TypeScript</li>
            <li class="tag">Node.js</li>
            <li class="tag">Docker</li>
            <li class="tag">Azure</li>
          </ul>
        </aside>

        <div class="n-card">
          <div class="n-card__bar">
            <span>CURRICULUM VITAE</span>
            <span>SUYASHCHANDRA.COM</span>
          </div>
          <span class="kicker">FULLSTACK DEVELOPER · SAPIENS R&amp;D</span>
          <h1 class="display-name">${esc(player.name)}</h1>
          <p class="lead">${esc(player.bio)}</p>

          <div class="metrics-row" aria-label="Career highlights">
            <div>
              <div class="metric__val">4+ YRS</div>
              <div class="metric__lbl">Full-Stack Experience</div>
            </div>
          </div>

          <div class="actions">
            <button type="button" class="n-btn n-btn--solid" data-go="experience">EXPERIENCE →</button>
            <button type="button" class="n-btn" data-go="projects">PROJECTS</button>
            <button type="button" class="n-btn" data-go="contact">CONTACT</button>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderExperience() {
  const exp = RESUME_DATA.experience[state.expIdx] || RESUME_DATA.experience[0];
  return `
    <section class="view">
      <div class="section-head">
        <div>
          <span class="kicker" style="margin-bottom:0.15rem;">WORK HISTORY</span>
          <h2 class="section-title">Experience</h2>
        </div>
        <div class="sub-tabs" role="tablist" aria-label="Select employer">
          ${RESUME_DATA.experience
            .map(
              (item, idx) => `
            <button
              type="button"
              class="sub-tab ${idx === state.expIdx ? 'is-active' : ''}"
              data-exp="${idx}"
              role="tab"
              aria-selected="${idx === state.expIdx ? 'true' : 'false'}"
            >
              ${esc(item.company.toUpperCase())} (${idx === 0 ? '2022–PRESENT' : '2022'})
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <article class="n-card">
        <div class="n-card__bar">
          <span>${esc(exp.company.toUpperCase())} · ${esc(exp.location.toUpperCase())}</span>
          <span>${esc(exp.period)}</span>
        </div>

        <h3 class="card-title" style="font-size:1.1rem;">${esc(exp.role)}</h3>

        <ul class="bullets">
          ${exp.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}
        </ul>

        <ul class="tags" aria-label="Technologies used">
          ${exp.loot.map((t) => `<li class="tag">${esc(t)}</li>`).join('')}
        </ul>
      </article>
    </section>
  `;
}

function renderProjects() {
  const cats = ['ALL', ...new Set(RESUME_DATA.projects.map((p) => p.category))];
  const items =
    state.projectFilter === 'ALL'
      ? RESUME_DATA.projects
      : RESUME_DATA.projects.filter((p) => p.category === state.projectFilter);

  return `
    <section class="view">
      <div class="section-head">
        <div>
          <span class="kicker" style="margin-bottom:0.15rem;">SELECTED WORK</span>
          <h2 class="section-title">Projects</h2>
        </div>
        <div class="sub-tabs" role="tablist" aria-label="Filter projects">
          ${cats
            .map(
              (cat) => `
            <button
              type="button"
              class="sub-tab ${cat === state.projectFilter ? 'is-active' : ''}"
              data-filter="${esc(cat)}"
              role="tab"
              aria-selected="${cat === state.projectFilter ? 'true' : 'false'}"
            >
              ${esc(cat)}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="grid grid--2">
        ${items
          .map(
            (p) => `
          <article class="n-card">
            <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:0.68rem; color:var(--ink-muted); margin-bottom:0.3rem;">
              <span>${esc(p.category)}</span>
              <span style="color:var(--accent); font-weight:600;">${esc(p.year)}</span>
            </div>
            <h3 class="card-title">${esc(p.title)}</h3>
            <p class="card-copy">${esc(p.summary)}</p>
            <ul class="tags" style="margin-top:0.55rem;">
              ${p.tech.slice(0, 4).map((t) => `<li class="tag">${esc(t)}</li>`).join('')}
            </ul>
            <div class="card-foot">
              <button type="button" class="n-link" data-open-project="${esc(p.id)}">VIEW DETAILS →</button>
              <div style="display:flex; gap:0.85rem;">
                ${p.liveUrl ? `<a class="n-link" href="${esc(p.liveUrl)}" target="_blank" rel="noopener noreferrer">LIVE ↗</a>` : ''}
                <a class="n-link" href="${esc(p.repoUrl)}" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>
              </div>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    </section>
  `;
}

function renderSkills() {
  const { skills, education, certifications } = RESUME_DATA;
  let body = '';

  if (state.skillsTab === 'stack') {
    body = `
      <div class="grid grid--2 grid--4">
        ${skills
          .map(
            (s) => `
          <article class="n-card">
            <div class="n-card__bar">
              <span>${esc(s.group)}</span>
              <span>■</span>
            </div>
            <ul class="tags">
              ${s.items.map((item) => `<li class="tag">${esc(item)}</li>`).join('')}
            </ul>
          </article>
        `
          )
          .join('')}
      </div>
    `;
  } else {
    body = `
      <div class="grid grid--2">
        <article class="n-card">
          <div class="n-card__bar">
            <span>EDUCATION</span>
            <span>${esc(education.period)}</span>
          </div>
          <h3 class="card-title">${esc(education.degree)}</h3>
          <p class="card-copy">${esc(education.school)}</p>
        </article>
        <article class="n-card">
          <div class="n-card__bar">
            <span>CERTIFICATIONS</span>
            <span>4</span>
          </div>
          <ul class="bullets" style="margin:0;">
            ${certifications.map((c) => `<li>${esc(c)}</li>`).join('')}
          </ul>
        </article>
      </div>
    `;
  }

  return `
    <section class="view">
      <div class="section-head">
        <div>
          <span class="kicker" style="margin-bottom:0.15rem;">QUALIFICATIONS</span>
          <h2 class="section-title">Skills &amp; Education</h2>
        </div>
        <div class="sub-tabs" role="tablist">
          <button type="button" class="sub-tab ${state.skillsTab === 'stack' ? 'is-active' : ''}" data-skills="stack">TECHNICAL SKILLS</button>
          <button type="button" class="sub-tab ${state.skillsTab === 'edu' ? 'is-active' : ''}" data-skills="edu">EDUCATION &amp; CERTS</button>
        </div>
      </div>
      ${body}
    </section>
  `;
}

function renderContact() {
  const { player } = RESUME_DATA;
  return `
    <section class="view">
      <div class="section-head">
        <div>
          <span class="kicker" style="margin-bottom:0.15rem;">GET IN TOUCH</span>
          <h2 class="section-title">Contact</h2>
        </div>
      </div>

      <p class="card-copy" style="max-width:58ch;">
        Based in Bengaluru, India. Open to full-stack engineering roles, R&amp;D initiatives, and technical collaborations.
      </p>

      <div class="grid grid--2">
        <a class="contact-tile" href="${esc(player.github)}" target="_blank" rel="noopener noreferrer">
          <div>
            <div class="contact-tile__k">GITHUB</div>
            <div class="contact-tile__v">${esc(player.githubLabel)}</div>
          </div>
          <span style="color:var(--accent); font-weight:700;">↗</span>
        </a>
        <a class="contact-tile" href="${esc(player.linkedin)}" target="_blank" rel="noopener noreferrer">
          <div>
            <div class="contact-tile__k">LINKEDIN</div>
            <div class="contact-tile__v">${esc(player.linkedinLabel)}</div>
          </div>
          <span style="color:var(--accent); font-weight:700;">↗</span>
        </a>
        <a class="contact-tile" href="mailto:${esc(player.email)}">
          <div>
            <div class="contact-tile__k">EMAIL</div>
            <div class="contact-tile__v">${esc(player.email)}</div>
          </div>
          <span style="color:var(--accent); font-weight:700;">↗</span>
        </a>
        <a class="contact-tile" href="tel:${esc(player.phone)}">
          <div>
            <div class="contact-tile__k">PHONE</div>
            <div class="contact-tile__v">${esc(player.phone)}</div>
          </div>
          <span style="color:var(--accent); font-weight:700;">↗</span>
        </a>
      </div>

      <div class="actions" style="margin-top:0.25rem;">
        <a class="n-btn n-btn--solid" href="mailto:${esc(player.email)}">EMAIL SUYASH →</a>
        <button type="button" class="n-btn" id="copy-email-btn">COPY EMAIL</button>
      </div>
    </section>
  `;
}

function render() {
  const map = {
    summary: renderSummary,
    experience: renderExperience,
    projects: renderProjects,
    skills: renderSkills,
    contact: renderContact,
  };
  stageEl.innerHTML = (map[state.section] || renderSummary)();

  const idx = SECTIONS.indexOf(state.section);
  if (counterEl) counterEl.textContent = `0${idx + 1} / 0${SECTIONS.length}`;
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.go === state.section);
  });
}

function go(id) {
  if (!SECTIONS.includes(id)) return;
  state.section = id;
  render();
  if (stageEl) stageEl.scrollTop = 0;
}

function step(delta) {
  const idx = SECTIONS.indexOf(state.section);
  go(SECTIONS[(idx + delta + SECTIONS.length) % SECTIONS.length]);
}

render();
initStickmanArena(document.getElementById('duel-canvas'));

/* ==========================================================================
   Events, Modal & Keyboard Navigation
   ========================================================================== */
let toastTimer = null;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 1800);
}

function openModal(id) {
  const p = RESUME_DATA.projects.find((item) => item.id === id);
  if (!p || !modalEl || !modalBodyEl) return;
  modalBodyEl.innerHTML = `
    <span class="kicker">${esc(p.category)} · ${esc(p.year)}</span>
    <h2 id="modal-title" class="section-title" style="margin-bottom:0.65rem;">${esc(p.title)}</h2>
    <p class="card-copy" style="margin-bottom:0.6rem;">${esc(p.summary)}</p>
    <p class="card-copy" style="margin-bottom:1rem;">${esc(p.details)}</p>
    <ul class="tags" style="margin-bottom:1.15rem;">
      ${p.tech.map((t) => `<li class="tag">${esc(t)}</li>`).join('')}
    </ul>
    <div class="actions" style="margin-top:0;">
      ${p.liveUrl ? `<a class="n-btn n-btn--solid" href="${esc(p.liveUrl)}" target="_blank" rel="noopener noreferrer">OPEN LIVE ↗</a>` : ''}
      <a class="n-btn" href="${esc(p.repoUrl)}" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>
    </div>
  `;
  modalEl.hidden = false;
}

function closeModal() {
  if (modalEl) modalEl.hidden = true;
}

document.addEventListener('click', async (e) => {
  const goBtn = e.target.closest('[data-go]');
  if (goBtn) { go(goBtn.dataset.go); return; }

  const expBtn = e.target.closest('[data-exp]');
  if (expBtn) { state.expIdx = Number(expBtn.dataset.exp || 0); render(); return; }

  const fBtn = e.target.closest('[data-filter]');
  if (fBtn) { state.projectFilter = fBtn.dataset.filter || 'ALL'; render(); return; }

  const sBtn = e.target.closest('[data-skills]');
  if (sBtn) { state.skillsTab = sBtn.dataset.skills || 'stack'; render(); return; }

  const pBtn = e.target.closest('[data-open-project]');
  if (pBtn) { openModal(pBtn.dataset.openProject); return; }

  if (e.target.hasAttribute('data-close-modal')) { closeModal(); return; }

  if (e.target.closest('#copy-email-btn')) {
    try {
      await navigator.clipboard.writeText(RESUME_DATA.player.email);
      showToast(`Copied ${RESUME_DATA.player.email}`);
    } catch {
      showToast(RESUME_DATA.player.email);
    }
  }
});

prevBtn?.addEventListener('click', () => step(-1));
nextBtn?.addEventListener('click', () => step(1));

function launchRealFight() {
  if (activeEpicFight || !epicOverlayEl || !epicCanvasEl) return;
  closeModal();
  document.body.classList.add('epic-active');
  epicOverlayEl.hidden = false;
  if (epicMuteBtn) epicMuteBtn.textContent = 'SFX: ON';
  activeEpicFight = startEpicFight({ canvas: epicCanvasEl });
}

function exitRealFight() {
  if (!activeEpicFight) return;
  activeEpicFight.stop();
  activeEpicFight = null;
  epicOverlayEl.hidden = true;
  document.body.classList.remove('epic-active');
}

realFightBtn?.addEventListener('click', launchRealFight);
epicExitBtn?.addEventListener('click', exitRealFight);
epicMuteBtn?.addEventListener('click', () => {
  if (!activeEpicFight) return;
  const muted = activeEpicFight.toggleMute();
  epicMuteBtn.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
});

window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') {
    if (activeEpicFight) exitRealFight();
    else closeModal();
  } else if (activeEpicFight) {
    return;
  } else if (e.key === 'ArrowRight') step(1);
  else if (e.key === 'ArrowLeft') step(-1);
  else if (e.key >= '1' && e.key <= '5') go(SECTIONS[Number(e.key) - 1]);
});
