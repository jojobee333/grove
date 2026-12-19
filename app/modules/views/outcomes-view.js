/**
 * outcomes-view.js
 * Learning outcomes (progress view + module overview) and module overview page.
 * Pure HTML generators; every new data field is optional.
 */

import { computeOutcomeProgress, outcomesForModule } from '../outcomes.js';
import { escapeHtml } from './card-review-view.js';

const pct = v => Math.round((v ?? 0) * 100);

function outcomeRow(o) {
  const color = o.status === 'achieved' ? 'var(--accent)' : o.progress >= 0.5 ? 'var(--warn)' : 'var(--danger)';
  return `
    <div class="outcome-row" data-outcome-id="${escapeHtml(o.id)}" data-status="${o.status}">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">
        <span style="font-size:14px"><strong>${escapeHtml(o.id)}</strong> ${escapeHtml(o.text)}</span>
        <span class="badge ${o.status === 'achieved' ? 'badge-green' : o.status === 'in-progress' ? 'badge-amber' : 'badge-gray'}">${pct(o.progress)}%</span>
      </div>
      <div class="mastery-bar-wrap"><div class="mastery-bar-fill" style="width:${pct(o.progress)}%;background:${color}"></div></div>
      <div class="text-muted" style="font-size:11px">${o.bloom ? `${escapeHtml(o.bloom)} · ` : ''}${o.lessonsDone}/${o.lessonsTotal} lessons${o.mastery !== null ? ` · ${pct(o.mastery)}% concept mastery` : ''}${o.quizScore !== null ? ` · quiz ${pct(o.quizScore)}%` : ''}</div>
    </div>`;
}

function itemText(d) {
  return typeof d === 'string' ? d : d?.title ?? d?.text ?? '';
}

/** Outcomes section for the progress view ('' when the course has none). */
export function renderOutcomesSectionHTML(course, progress) {
  const outcomes = computeOutcomeProgress(course, progress);
  const capstone = course?.capstone;
  if (!outcomes.length && !capstone) return '';
  const achieved = outcomes.filter(o => o.status === 'achieved').length;
  const capstoneHtml = capstone ? `
    <div class="card card-sm" id="capstone-card" style="margin-top:12px">
      <h3 style="margin:0 0 4px">Capstone: ${escapeHtml(capstone.title ?? '')}</h3>
      <p style="margin:0 0 6px;font-size:13px">${escapeHtml(capstone.brief ?? '')}</p>
      ${(capstone.deliverables ?? []).length ? `<ul style="padding-left:1.2rem;font-size:13px">${capstone.deliverables.map(d => `<li>${escapeHtml(itemText(d))}</li>`).join('')}</ul>` : ''}
    </div>` : '';
  return `
    <section id="outcomes-section" style="margin-bottom:1.5rem">
      <h2>Learning outcomes</h2>
      ${outcomes.length ? `<p class="text-muted">${achieved}/${outcomes.length} outcomes achieved</p><div class="outcome-list">${outcomes.map(outcomeRow).join('')}</div>` : ''}
      ${capstoneHtml}
    </section>`;
}

function toList(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(itemText).filter(Boolean);
  return [String(value)];
}

/** Normalise entry_check items: strings or { q|question|prompt, a|answer }. */
export function normalizeEntryCheck(entryCheck) {
  const items = Array.isArray(entryCheck) ? entryCheck : (entryCheck?.questions ?? []);
  return items.map(item => typeof item === 'string'
    ? { q: item, a: '' }
    : { q: item.q ?? item.question ?? item.prompt ?? '', a: item.a ?? item.answer ?? '' }).filter(i => i.q);
}

function overviewParts(overview) {
  if (!overview) return { why: '', bullets: [] };
  if (typeof overview === 'string') return { why: overview, bullets: [] };
  if (Array.isArray(overview)) return { why: '', bullets: toList(overview) };
  return {
    why: overview.why ?? overview.why_it_matters ?? overview.summary ?? '',
    bullets: toList(overview.by_the_end ?? overview.bullets ?? overview.outcomes),
  };
}

/**
 * Module overview block shown on a module page (empty string if nothing to show).
 * @param {object} module
 * @param {object} course
 * @param {object} progress
 * @param {{ freeRecall?: boolean }} [opts]
 */
export function renderModuleOverviewHTML(module, course, progress, { freeRecall = true } = {}) {
  const { why, bullets } = overviewParts(module.overview);
  const entry = normalizeEntryCheck(module.entry_check);
  const project = module.module_project;
  const retro = toList(module.retrospective_prompts);
  const mapped = new Set(outcomesForModule(course, module.id).map(o => o.id));
  const outcomes = computeOutcomeProgress(course, progress).filter(o => mapped.has(o.id));
  if (!why && !bullets.length && !entry.length && !project && !retro.length && !outcomes.length) return '';

  const entryHtml = entry.length ? `
    <h3>Entry check <span class="text-muted" style="font-size:12px">(retrieve from the previous module)</span></h3>
    <ol class="entry-check">${entry.map((e, i) => `
      <li data-entry="${i}"><div>${escapeHtml(e.q)}</div>
        ${freeRecall ? '<textarea class="gc-recall" rows="2" placeholder="Try to answer from memory…"></textarea>' : ''}
        ${e.a ? `<button class="btn btn-sm" onclick="this.nextElementSibling.style.display='block';this.style.display='none'">Reveal answer</button><div class="gc-extra" style="display:none">${escapeHtml(e.a)}</div>` : ''}
      </li>`).join('')}</ol>` : '';

  const projectHtml = project ? `
    <h3>Module project</h3>
    <div class="card card-sm" id="module-project">
      ${typeof project === 'string' ? escapeHtml(project) : `<strong>${escapeHtml(project.title ?? '')}</strong><p style="margin:4px 0">${escapeHtml(project.brief ?? project.description ?? '')}</p>${(project.deliverables ?? []).length ? `<ul style="padding-left:1.2rem">${project.deliverables.map(d => `<li>${escapeHtml(itemText(d))}</li>`).join('')}</ul>` : ''}`}
    </div>` : '';

  const saved = progress?.retros?.[module.id] ?? [];
  const retroHtml = retro.length ? `
    <h3>Retrospective</h3>
    <ul style="list-style:none;padding:0" id="retro-prompts">${retro.map((p, i) => `
      <li style="margin-bottom:8px"><div style="font-size:14px">${escapeHtml(p)}</div>
        <textarea class="gc-recall" rows="2" data-retro="${i}" oninput="saveRetro('${escapeHtml(module.id)}',${i},this.value)">${escapeHtml(saved[i] ?? '')}</textarea></li>`).join('')}</ul>` : '';

  return `
    <section class="module-overview" id="module-overview" data-module="${escapeHtml(module.id)}">
      ${why ? `<p class="overview-why">${escapeHtml(why)}</p>` : ''}
      ${bullets.length ? `<h3>By the end you can</h3><ul class="by-the-end">${bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
      ${outcomes.length ? `<h3>Outcomes</h3><div class="outcome-list">${outcomes.map(outcomeRow).join('')}</div>` : ''}
      ${entryHtml}${projectHtml}${retroHtml}
    </section>`;
}
