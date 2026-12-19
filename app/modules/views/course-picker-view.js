/**
 * course-picker-view.js
 * Course picker shown when no ?course= is given: loading, error, empty, populated (with filter).
 * Pure HTML builders are exported for tests; mountCoursePicker() does the fetch and DOM wiring.
 */

import { escapeHtml } from './card-review-view.js';

const num = n => (Number.isFinite(Number(n)) ? Number(n) : 0);

function readProgressPct(course, storage) {
  try {
    const saved = storage.getItem('grove_progress_' + course.slug);
    const prog = saved ? JSON.parse(saved) : null;
    const done = prog ? Object.keys(prog.lessons || {}).length : 0;
    return course.total_lessons ? Math.min(100, Math.round(done / course.total_lessons * 100)) : 0;
  } catch {
    return 0;
  }
}

export function generatedHTML(course) {
  const raw = course.generated_at ?? course.generated;
  const d = raw ? new Date(raw) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  const hasTime = String(raw).includes('T');
  const label = hasTime
    ? d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
    : d.toLocaleDateString(undefined, { dateStyle: 'medium', timeZone: 'UTC' });
  return `<span class="course-generated">Generated <time datetime="${escapeHtml(String(raw))}">${escapeHtml(label)}</time></span>`;
}

export function courseCardHTML(course, pct = 0) {
  const title = escapeHtml(course.title ?? course.slug);
  const desc = escapeHtml(course.description ?? '');
  const progress = pct > 0
    ? `<div class="course-progress">
         <div class="progress-bar" role="progressbar" aria-label="Progress for ${title}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div class="progress-fill" style="width:${pct}%"></div></div>
         <span class="course-progress-text">${pct}% complete</span>
       </div>`
    : '<span class="badge badge-gray course-status"><span aria-hidden="true">○</span> Not started</span>';
  return `
    <li class="course-item">
      <a class="course-card" href="?course=${encodeURIComponent(course.slug)}">
        <span class="course-title">${title}</span>
        <span class="course-desc">${desc}</span>
        <span class="course-meta">${num(course.total_modules)} modules · ${num(course.total_lessons)} lessons · ${num(course.total_cards)} cards</span>
        ${generatedHTML(course)}
        ${progress}
        <span class="course-open" aria-hidden="true">${pct > 0 ? 'Continue' : 'Open'} →</span>
      </a>
    </li>`;
}

const LOAD_BTN = '<button type="button" class="btn" data-action="load-bundle">Load bundle.json</button>';
const LOAD_BTN_PRIMARY = '<button type="button" class="btn btn-primary" data-action="load-bundle">Load bundle.json</button>';

export function pickerLoadingHTML() {
  const skeleton = '<li class="course-item"><div class="course-card skeleton-card" aria-hidden="true"><span class="skeleton sk-title"></span><span class="skeleton sk-line"></span><span class="skeleton sk-line sk-short"></span></div></li>';
  return `
    <div class="picker" aria-busy="true">
      <h1>Choose a course</h1>
      <p role="status" class="picker-status">Loading courses…</p>
      <ul class="course-grid" role="list">${skeleton.repeat(3)}</ul>
    </div>`;
}

export function pickerErrorHTML(detail = '') {
  return `
    <div class="picker">
      <h1>Choose a course</h1>
      <div class="state-panel state-error" role="alert">
        <p class="state-title"><span aria-hidden="true">⚠</span> Couldn't load courses</p>
        <p>The course list (curriculum/index.json) could not be read${detail ? `: ${escapeHtml(detail)}` : ''}. Check that the server runs from the grove folder, then try again, or open a bundle file directly.</p>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" data-action="retry">Retry</button>
          ${LOAD_BTN}
        </div>
      </div>
    </div>`;
}

export function pickerEmptyHTML() {
  return `
    <div class="picker">
      <h1>Choose a course</h1>
      <div class="state-panel" role="status">
        <p class="state-title">No courses yet</p>
        <p>Generate a course with the /grove skill, then load its bundle.json here.</p>
        <div class="btn-row">${LOAD_BTN_PRIMARY}</div>
      </div>
    </div>`;
}

export function pickerListHTML(courses, storage) {
  return `
    <div class="picker">
      <div class="picker-head">
        <h1>Choose a course</h1>
        <div class="picker-filter">
          <label for="course-filter">Filter courses</label>
          <input type="search" id="course-filter" class="input" placeholder="Search by title or topic" autocomplete="off">
        </div>
      </div>
      <p class="picker-status" id="course-count" role="status" aria-live="polite">${courses.length} courses</p>
      <ul class="course-grid" id="course-grid" role="list">${courses.map(c => courseCardHTML(c, readProgressPct(c, storage))).join('')}</ul>
      <div class="state-panel" id="course-nomatch" role="status" hidden>
        <p class="state-title">No courses match your filter</p>
        <div class="btn-row"><button type="button" class="btn" data-action="clear-filter">Clear filter</button></div>
      </div>
      <p class="picker-foot">Or ${LOAD_BTN.replace('class="btn"', 'class="btn btn-sm"')} manually.</p>
    </div>`;
}

export function filterCourses(courses, query) {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return courses;
  return courses.filter(c => `${c.title ?? ''} ${c.description ?? ''} ${c.slug ?? ''}`.toLowerCase().includes(q));
}

/**
 * Render the picker into `main` and keep it interactive.
 * @param {HTMLElement} main
 * @param {{ indexUrl: string|URL, fetchFn?: Function, storage?: Storage }} opts
 */
export async function mountCoursePicker(main, { indexUrl, fetchFn = fetch, storage = localStorage } = {}) {
  const clickLoad = () => document.getElementById('file-input')?.click();

  main.innerHTML = pickerLoadingHTML();

  let courses;
  try {
    const res = await fetchFn(indexUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const index = await res.json();
    courses = Array.isArray(index?.courses) ? index.courses : [];
  } catch (err) {
    main.innerHTML = pickerErrorHTML(err?.message);
    wire(main, { onRetry: () => mountCoursePicker(main, { indexUrl, fetchFn, storage }), clickLoad });
    return 'error';
  }

  if (!courses.length) {
    main.innerHTML = pickerEmptyHTML();
    wire(main, { clickLoad });
    return 'empty';
  }

  main.innerHTML = pickerListHTML(courses, storage);
  const input = main.querySelector('#course-filter');
  const grid = main.querySelector('#course-grid');
  const count = main.querySelector('#course-count');
  const nomatch = main.querySelector('#course-nomatch');
  const apply = () => {
    const shown = filterCourses(courses, input.value);
    grid.innerHTML = shown.map(c => courseCardHTML(c, readProgressPct(c, storage))).join('');
    grid.hidden = !shown.length;
    nomatch.hidden = !!shown.length;
    count.textContent = shown.length === courses.length ? `${courses.length} courses` : `${shown.length} of ${courses.length} courses`;
  };
  input.addEventListener('input', apply);
  wire(main, { clickLoad, onClear: () => { input.value = ''; apply(); input.focus(); } });
  return 'populated';
}

function wire(main, { onRetry, clickLoad, onClear }) {
  main.querySelectorAll('[data-action]').forEach(btn => {
    const a = btn.dataset.action;
    if (a === 'retry' && onRetry) btn.addEventListener('click', onRetry);
    if (a === 'load-bundle') btn.addEventListener('click', clickLoad);
    if (a === 'clear-filter' && onClear) btn.addEventListener('click', onClear);
  });
}
