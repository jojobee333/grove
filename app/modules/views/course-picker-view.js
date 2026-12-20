/**
 * course-picker-view.js
 * Course picker shown when no ?course= is given: loading, error, empty, populated (with filter).
 * Pure HTML builders are exported for tests; mountCoursePicker() does the fetch and DOM wiring.
 */

import { escapeHtml } from './card-review-view.js';
import { downloadBackup, importBackupFile } from '../progress-backup.js';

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

export const COMPLETE_AT_PCT = 80;

/** Prerequisites of `course` the learner has not finished yet, with titles resolved from the catalogue. */
export function unmetPrerequisites(course, all, storage) {
  const bySlug = new Map(all.map(c => [c.slug, c]));
  return (course.prerequisites ?? [])
    .map(p => ({ ...p, course: bySlug.get(p.slug) }))
    .filter(p => p.course && readProgressPct(p.course, storage) < COMPLETE_AT_PCT)
    .map(p => ({ slug: p.slug, title: p.course.title ?? p.slug, level: p.level === 'required' ? 'required' : 'recommended', reason: p.reason ?? '' }))
    .sort((a, b) => (a.level === 'required' ? 0 : 1) - (b.level === 'required' ? 0 : 1));
}

/** Keeps each series together and in order; other courses keep their position. */
export function orderCourses(list) {
  const out = [];
  const seen = new Set();
  for (const c of list) {
    const sid = c.series?.id;
    if (!sid) { out.push(c); continue; }
    if (seen.has(sid)) continue;
    seen.add(sid);
    out.push(...list.filter(x => x.series?.id === sid).sort((a, b) => (a.series.order ?? 0) - (b.series.order ?? 0)));
  }
  return out;
}

export function seriesBadgeHTML(course) {
  const s = course.series;
  if (!s?.name) return '';
  const part = s.order ? ` · Part ${num(s.order)}${s.total ? ` of ${num(s.total)}` : ''}` : '';
  return `<span class="course-series">${escapeHtml(s.name)} series${part}</span>`;
}

export function prerequisitesHTML(unmet) {
  if (!unmet?.length) return '';
  const items = unmet.map(p => `<li class="prereq prereq-${p.level}"><strong>${p.level === 'required' ? 'Take first' : 'Recommended first'}:</strong> ${escapeHtml(p.title)}${p.reason ? ` <span class="prereq-reason">${escapeHtml(p.reason)}</span>` : ''}</li>`).join('');
  return `<ul class="course-prereqs" aria-label="Prerequisites">${items}</ul>`;
}

export function scopeHTML(course, all = []) {
  const s = course.scope;
  if (!s) return '';
  const titleOf = slug => all.find(c => c.slug === slug)?.title ?? slug;
  const list = items => `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
  const covers = (s.covers ?? []).map(escapeHtml);
  const not = (s.does_not_cover ?? []).map(n => n.covered_in
    ? `${escapeHtml(n.topic)} <span class="scope-ref">→ <a href="?course=${encodeURIComponent(n.covered_in)}">${escapeHtml(titleOf(n.covered_in))}</a></span>`
    : `${escapeHtml(n.topic)} <span class="scope-ref scope-gap">(not covered in any course yet)</span>`);
  const assumes = (s.assumes ?? []).map(escapeHtml);
  const level = s.level ? String(s.level).charAt(0).toUpperCase() + String(s.level).slice(1) : '';
  const summary = [level, s.estimated_hours ? `~${num(s.estimated_hours)} h` : ''].filter(Boolean).join(' · ');
  const next = s.after?.next
    ? ` Next: <a href="?course=${encodeURIComponent(s.after.next)}">${escapeHtml(titleOf(s.after.next))}</a>.`
    : '';
  return `<details class="course-scope">
    <summary>What's covered and what's not${summary ? ` <span class="scope-meta">${escapeHtml(summary)}</span>` : ''}</summary>
    <div class="scope-body">
      ${covers.length ? `<h3>Covers</h3>${list(covers)}` : ''}
      ${not.length ? `<h3>Does not cover</h3>${list(not)}` : ''}
      ${assumes.length ? `<h3>Assumes</h3>${list(assumes)}` : ''}
      ${s.after?.outcome ? `<h3>Afterwards</h3><p>${escapeHtml(s.after.outcome)}${next}</p>` : ''}
    </div>
  </details>`;
}

export function courseCardHTML(course, pct = 0, unmet = [], all = []) {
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
        ${seriesBadgeHTML(course)}
        <span class="course-title">${title}</span>
        <span class="course-desc">${desc}</span>
        <span class="course-meta">${num(course.total_modules)} modules · ${num(course.total_lessons)} lessons · ${num(course.total_cards)} cards</span>
        ${generatedHTML(course)}
        ${prerequisitesHTML(unmet)}
        ${progress}
        <span class="course-open" aria-hidden="true">${pct > 0 ? 'Continue' : 'Open'} →</span>
      </a>
      ${scopeHTML(course, all)}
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
      <a class="eng-entry" href="?program=engineering">
        <strong>Software Engineering Mastery →</strong>
        <span>94 weeks · 3 hours per week · Python interviews and Java projects</span>
      </a>
      <p class="picker-status" id="course-count" role="status" aria-live="polite">${courses.length} courses</p>
      ${categoryChipsHTML(courses)}
      <div id="course-grid">${courseGridHTML(courses, storage, true, courses)}</div>
      <div class="state-panel" id="course-nomatch" role="status" hidden>
        <p class="state-title">No courses match your filter</p>
        <div class="btn-row"><button type="button" class="btn" data-action="clear-filter">Clear filter</button></div>
      </div>
      <section class="backup-panel" aria-labelledby="backup-title">
        <h2 id="backup-title" class="category-title">Your data</h2>
        <p>Progress, notes and settings are stored in this browser only. Save a backup to move them to another device or keep them safe.</p>
        <div class="btn-row">
          <button type="button" class="btn" data-action="export-progress">Download backup</button>
          <button type="button" class="btn" data-action="import-progress">Restore from backup</button>
          <input type="file" id="backup-input" accept="application/json,.json" hidden>
        </div>
        <p class="picker-status" id="backup-status" role="status" aria-live="polite"></p>
      </section>
      <p class="picker-foot">Or ${LOAD_BTN.replace('class="btn"', 'class="btn btn-sm"')} manually.</p>
    </div>`;
}

export const UNCATEGORIZED = 'Uncategorized';
export const categoryOf = c => (c.category && String(c.category).trim()) || UNCATEGORIZED;

export function filterCourses(courses, query, category = '') {
  const q = String(query ?? '').trim().toLowerCase();
  return courses.filter(c => {
    if (category && categoryOf(c) !== category) return false;
    if (!q) return true;
    const hay = `${c.title ?? ''} ${c.description ?? ''} ${c.slug ?? ''} ${categoryOf(c)} ${c.series?.name ?? ''} ${(c.tags ?? []).join(' ')}`;
    return hay.toLowerCase().includes(q);
  });
}

/** Categories in alphabetical order (Uncategorized last) with course counts. */
export function categoryCounts(courses) {
  const map = new Map();
  for (const c of courses) map.set(categoryOf(c), (map.get(categoryOf(c)) ?? 0) + 1);
  return [...map.entries()]
    .sort(([a], [b]) => (a === UNCATEGORIZED) - (b === UNCATEGORIZED) || a.localeCompare(b))
    .map(([name, count]) => ({ name, count }));
}

export function categoryChipsHTML(courses, active = '') {
  const chip = (name, label, count) =>
    `<button type="button" class="chip" data-category="${escapeHtml(name)}" aria-pressed="${name === active}">${escapeHtml(label)} <span class="chip-count">${count}</span></button>`;
  return `<div class="category-chips" role="group" aria-label="Filter by category">${chip('', 'All', courses.length)}${categoryCounts(courses).map(({ name, count }) => chip(name, name, count)).join('')}</div>`;
}

/** Course cards grouped under category headings (a flat list when a single category is selected). */
export function courseGridHTML(courses, storage, grouped = true, all = courses) {
  const cards = list => orderCourses(list).map(c => courseCardHTML(c, readProgressPct(c, storage), unmetPrerequisites(c, all, storage), all)).join('');
  if (!grouped) return `<ul class="course-grid" role="list">${cards(courses)}</ul>`;
  return categoryCounts(courses).map(({ name }, i) => {
    const list = courses.filter(c => categoryOf(c) === name);
    return `<section class="course-category" aria-labelledby="cat-${i}">
      <h2 class="category-title" id="cat-${i}">${escapeHtml(name)} <span class="chip-count">${list.length}</span></h2>
      <ul class="course-grid" role="list">${cards(list)}</ul>
    </section>`;
  }).join('');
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
  let category = '';
  const chips = main.querySelectorAll('.category-chips [data-category]');
  const apply = () => {
    const shown = filterCourses(courses, input.value, category);
    chips.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.category === category)));
    grid.innerHTML = courseGridHTML(shown, storage, !category, courses);
    grid.hidden = !shown.length;
    nomatch.hidden = !!shown.length;
    count.textContent = shown.length === courses.length ? `${courses.length} courses` : `${shown.length} of ${courses.length} courses`;
  };
  input.addEventListener('input', apply);
  chips.forEach(b => b.addEventListener('click', () => { category = b.dataset.category; apply(); }));
  wireBackup(main, storage, () => { grid.innerHTML = courseGridHTML(filterCourses(courses, input.value, category), storage, !category, courses); });
  wire(main, { clickLoad, onClear: () => { input.value = ''; category = ''; apply(); input.focus(); } });
  return 'populated';
}

function wireBackup(main, storage, onRestored) {
  const status = main.querySelector('#backup-status');
  const input = main.querySelector('#backup-input');
  main.querySelector('[data-action="export-progress"]')?.addEventListener('click', () => {
    downloadBackup(storage);
    status.textContent = 'Backup downloaded.';
  });
  main.querySelector('[data-action="import-progress"]')?.addEventListener('click', () => input.click());
  input?.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const n = await importBackupFile(storage, file);
      status.textContent = `Restored ${n} items from ${file.name}.`;
      onRestored();
    } catch (err) {
      status.textContent = err.message;
    }
    input.value = '';
  });
}

function wire(main, { onRetry, clickLoad, onClear }) {
  main.querySelectorAll('[data-action]').forEach(btn => {
    const a = btn.dataset.action;
    if (a === 'retry' && onRetry) btn.addEventListener('click', onRetry);
    if (a === 'load-bundle') btn.addEventListener('click', clickLoad);
    if (a === 'clear-filter' && onClear) btn.addEventListener('click', onClear);
  });
}
