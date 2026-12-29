import { RESUME_DATA } from './data.js';
import { initStickmanArena } from './arena.js';
import { startEpicFight } from './epic-fight.js';

const SECTIONS = ['summary', 'experience', 'projects', 'skills'];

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
function renderContactRail() {
  const { profile } = RESUME_DATA;
  return `
    <aside class="n-card contact-rail" aria-label="Contact details">
      <div>
        <div class="n-card__bar">
          <span>CONTACT</span>
        </div>
        <a class="meta-row meta-row--link" href="mailto:${esc(profile.email)}">
          <span class="meta-k">EMAIL</span>
          <span class="meta-v">${esc(profile.email)} ↗</span>
        </a>
        <a class="meta-row meta-row--link" href="tel:${esc(profile.phone)}">
          <span class="meta-k">PHONE</span>
          <span class="meta-v">${esc(profile.phone)} ↗</span>
        </a>
        <a class="meta-row meta-row--link" href="${esc(profile.github)}" target="_blank" rel="noopener noreferrer">
          <span class="meta-k">GITHUB</span>
          <span class="meta-v">${esc(profile.githubLabel)} ↗</span>
        </a>
        <a class="meta-row meta-row--link" href="${esc(profile.linkedin)}" target="_blank" rel="noopener noreferrer">
          <span class="meta-k">LINKEDIN</span>
          <span class="meta-v">${esc(profile.linkedinLabel)} ↗</span>
        </a>
      </div>

      <div class="contact-rail__actions">
        <a class="n-btn n-btn--solid" href="mailto:${esc(profile.email)}">EMAIL →</a>
        <button type="button" class="n-btn" data-copy-email>COPY EMAIL</button>
      </div>
    </aside>
  `;
}

const SECTION_LABELS = {
  summary: 'SUMMARY',
  experience: 'EXPERIENCE',
  projects: 'PROJECTS',
  skills: 'SKILLS',
};

function renderStageTabs() {
  return `
    <div class="section-head">
      <nav class="stage-tabs" aria-label="Resume sections">
        ${SECTIONS.map(
          (id) => `
          <button
            type="button"
            class="stage-tab ${state.section === id ? 'is-active' : ''}"
            data-go="${id}"
            aria-current="${state.section === id ? 'page' : 'false'}"
          >
            <span>${SECTION_LABELS[id]}</span>
          </button>
        `
        ).join('')}
      </nav>
    </div>
  `;
}

function getDynamicExperience(startDateStr = '2022-07-12') {
  const [sy, sm, sd] = startDateStr.split('-').map(Number);
  const now = new Date();
  let years = now.getFullYear() - sy;
  let months = now.getMonth() + 1 - sm;
  if (now.getDate() < sd) months -= 1;
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  const yPart = `${years} yr${years === 1 ? '' : 's'}`;
  const mPart = months > 0 ? ` ${months} mo${months === 1 ? '' : 's'}` : '';
  return `${yPart}${mPart}`;
}

function renderSummary() {
  const { profile } = RESUME_DATA;
  const expDuration = getDynamicExperience(profile.careerStart);
  return `
    <section class="view">
      ${renderStageTabs()}
      <div class="summary-grid">
        <aside class="n-card summary-rail" aria-label="Profile overview">
          <div>
            <div class="n-card__bar">
              <span>PROFILE</span>
            </div>
            <div class="meta-row">
              <span class="meta-k">ROLE</span>
              <span class="meta-v">${esc(profile.role)}</span>
            </div>
            <div class="meta-row">
              <span class="meta-k">COMPANY</span>
              <span class="meta-v">${esc(profile.company)}</span>
            </div>
            <div class="meta-row">
              <span class="meta-k">LOCATION</span>
              <span class="meta-v">${esc(profile.location)}</span>
            </div>
            <div class="meta-row">
              <span class="meta-k">EDUCATION</span>
              <span class="meta-v">${esc(profile.educationShort)}</span>
            </div>
          </div>

          <ul class="tags" aria-label="Core technologies">
            ${profile.coreTech.map((t) => `<li class="tag">${esc(t)}</li>`).join('')}
          </ul>
        </aside>

        <div class="n-card summary-main">
          <div>
            <div class="n-card__bar">
              <span>CURRICULUM VITAE</span>
            </div>
            <span class="kicker">PROFESSIONAL SUMMARY</span>
            <h1 class="display-name">${esc(profile.name)}</h1>
            <p class="lead">${esc(profile.bio)}</p>
          </div>

          <div class="cv-exp" aria-label="Dynamic work experience">
            <span class="cv-exp__k">EXPERIENCE</span>
            <span class="cv-exp__v">${esc(expDuration)}</span>
          </div>
        </div>

        ${renderContactRail()}
      </div>
    </section>
  `;
}

function renderExperience() {
  const exp = RESUME_DATA.experience[state.expIdx] || RESUME_DATA.experience[0];
  return `
    <section class="view">
      ${renderStageTabs()}
      <div class="summary-grid">
        <aside class="n-card category-rail" aria-label="Select employer">
          <div>
            <div class="n-card__bar">
              <span>COMPANIES</span>
            </div>
            <div class="rail-nav" role="tablist" aria-label="Select employer">
              ${RESUME_DATA.experience
                .map(
                  (item, idx) => `
                <button
                  type="button"
                  class="rail-item ${idx === state.expIdx ? 'is-active' : ''}"
                  data-exp="${idx}"
                  role="tab"
                  aria-selected="${idx === state.expIdx ? 'true' : 'false'}"
                >
                  <span class="rail-item__main">
                    <span>${esc(item.company.toUpperCase())}</span>
                  </span>
                  <span class="rail-item__meta">${idx === 0 ? '2022–NOW' : '2022'}</span>
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        </aside>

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
            ${exp.tech.map((t) => `<li class="tag">${esc(t)}</li>`).join('')}
          </ul>
        </article>

        ${renderContactRail()}
      </div>
    </section>
  `;
}

function renderProjects() {
  return `
    <section class="view">
      ${renderStageTabs()}
      <div class="section-with-contact">
        <div class="section-main">
          <div class="grid grid--2">
            ${RESUME_DATA.projects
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
                  ${
                    p.liveUrl || p.repoUrl
                      ? `<div style="display:flex; gap:0.85rem;">
                          ${p.liveUrl ? `<a class="n-link" href="${esc(p.liveUrl)}" target="_blank" rel="noopener noreferrer">LIVE ↗</a>` : ''}
                          ${p.repoUrl ? `<a class="n-link" href="${esc(p.repoUrl)}" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>` : ''}
                        </div>`
                      : ''
                  }
                </div>
              </article>
            `
              )
              .join('')}
          </div>
        </div>

        ${renderContactRail()}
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
      ${renderStageTabs()}
      <div class="summary-grid">
        <aside class="n-card category-rail" aria-label="Select qualification category">
          <div>
            <div class="n-card__bar">
              <span>CATEGORIES</span>
            </div>
            <div class="rail-nav" role="tablist" aria-label="Select qualification category">
              <button
                type="button"
                class="rail-item ${state.skillsTab === 'stack' ? 'is-active' : ''}"
                data-skills="stack"
                role="tab"
                aria-selected="${state.skillsTab === 'stack' ? 'true' : 'false'}"
              >
                <span class="rail-item__main">
                  <span>TECHNICAL SKILLS</span>
                </span>
              </button>
              <button
                type="button"
                class="rail-item ${state.skillsTab === 'edu' ? 'is-active' : ''}"
                data-skills="edu"
                role="tab"
                aria-selected="${state.skillsTab === 'edu' ? 'true' : 'false'}"
              >
                <span class="rail-item__main">
                  <span>EDUCATION &amp; CERTS</span>
                </span>
              </button>
            </div>
          </div>
        </aside>

        <div class="section-main">
          ${body}
        </div>

        ${renderContactRail()}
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
  };
  stageEl.innerHTML = (map[state.section] || renderSummary)();

  const idx = SECTIONS.indexOf(state.section);
  if (counterEl) counterEl.textContent = `0${idx + 1} / 0${SECTIONS.length}`;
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
    <ul class="tags" style="margin-bottom:${p.liveUrl || p.repoUrl ? '1.15rem' : '0.25rem'};">
      ${p.tech.map((t) => `<li class="tag">${esc(t)}</li>`).join('')}
    </ul>
    ${
      p.liveUrl || p.repoUrl
        ? `<div class="actions" style="margin-top:0;">
            ${p.liveUrl ? `<a class="n-btn n-btn--solid" href="${esc(p.liveUrl)}" target="_blank" rel="noopener noreferrer">PLAY LIVE ↗</a>` : ''}
            ${p.repoUrl ? `<a class="n-btn" href="${esc(p.repoUrl)}" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>` : ''}
          </div>`
        : ''
    }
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

  const sBtn = e.target.closest('[data-skills]');
  if (sBtn) { state.skillsTab = sBtn.dataset.skills || 'stack'; render(); return; }

  const pBtn = e.target.closest('[data-open-project]');
  if (pBtn) { openModal(pBtn.dataset.openProject); return; }

  if (e.target.hasAttribute('data-close-modal')) { closeModal(); return; }

  if (e.target.closest('[data-copy-email]')) {
    try {
      await navigator.clipboard.writeText(RESUME_DATA.profile.email);
      showToast(`Copied ${RESUME_DATA.profile.email}`);
    } catch {
      showToast(RESUME_DATA.profile.email);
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
  else if (e.key >= '1' && e.key <= '4') go(SECTIONS[Number(e.key) - 1]);
});
