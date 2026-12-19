/**
 * pretest-view.js
 * Diagnostic pretest: offer banner, question form, per-concept result.
 */

import { hasPretest } from '../pretest.js';
import { escapeHtml } from './card-review-view.js';

const KEYS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export function renderPretestOfferHTML(bundle, progress) {
  if (!hasPretest(bundle)) return '';
  const rec = progress?.pretest;
  if (rec) {
    return `
      <div class="card card-sm" id="pretest-summary" style="margin-bottom:12px">
        <strong>Diagnostic pretest:</strong> ${Math.round(rec.score * 100)}% ·
        ${rec.known.length} concept${rec.known.length === 1 ? '' : 's'} known (lighter review) · ${rec.gaps.length} to learn
        <button class="btn btn-sm" style="margin-left:8px" onclick="startPretest()">Retake</button>
      </div>`;
  }
  if (progress?.pretestDismissed) return '';
  const n = bundle.pretest.questions.length;
  return `
    <div class="card" id="pretest-offer" style="margin-bottom:12px;border-left:3px solid var(--accent)">
      <h3 style="margin:0 0 4px">Start with a quick diagnostic?</h3>
      <p class="text-muted" style="margin:0 0 8px">${n} questions. We'll skip what you already know and focus on your gaps. Not graded.</p>
      <div class="btn-row" style="margin-top:0">
        <button class="btn btn-primary" id="pretest-start-btn" onclick="startPretest()">Take the pretest</button>
        <button class="btn" id="pretest-skip-btn" onclick="dismissPretest()">Skip for now</button>
      </div>
    </div>`;
}

function optionsOf(q) {
  const options = q.options ?? q.choices ?? {};
  return Array.isArray(options) ? Object.fromEntries(options.map((t, i) => [KEYS[i], t])) : options;
}

export function renderPretestHTML(pretest, answers = {}) {
  const questions = (pretest?.questions ?? []).filter(q => (q.type ?? 'mcq') === 'mcq');
  return `
    <h1>${escapeHtml(pretest?.title ?? 'Diagnostic pretest')}</h1>
    <p class="text-muted">Answer what you can. Guessing is fine; "I don't know" is a useful answer.</p>
    <div id="pretest-questions">${questions.map((q, i) => `
      <div class="question-card" data-question-id="${escapeHtml(q.id)}">
        <div class="question-text">${i + 1}. ${escapeHtml(q.question ?? q.prompt ?? '')}</div>
        <div class="option-list">${Object.entries(optionsOf(q)).map(([k, v]) => `
          <div class="option${answers[q.id] === k ? ' selected' : ''}" id="pt-${escapeHtml(q.id)}-${k}" onclick="pretestSelect('${escapeHtml(q.id)}','${k}')"><span class="option-key">${k}</span> ${escapeHtml(v)}</div>`).join('')}
        </div>
      </div>`).join('')}
    </div>
    <div class="btn-row"><button class="btn btn-primary" id="pretest-submit-btn" onclick="submitPretest()">Submit pretest</button></div>`;
}

export function renderPretestResultHTML(result, { conceptTitles = {}, lessonClasses = [], lessonTitles = {} } = {}) {
  const name = id => escapeHtml(conceptTitles[id] ?? id);
  const row = id => {
    const s = result.byConcept[id];
    return `<li data-concept="${escapeHtml(id)}" data-status="${s.status}">${name(id)} <span class="text-muted">(${s.correct}/${s.total})</span></li>`;
  };
  const skip = lessonClasses.filter(l => l.status === 'skip');
  return `
    <h1>Pretest results</h1>
    <p><strong>${result.correct}/${result.total}</strong> correct (${Math.round(result.score * 100)}%).</p>
    <div class="flex gap-8" style="flex-wrap:wrap;align-items:flex-start">
      <div class="card card-sm" style="flex:1;min-width:240px" id="pretest-known"><h3>Already known</h3><ul>${result.known.map(row).join('') || '<li class="text-muted">None yet</li>'}</ul></div>
      <div class="card card-sm" style="flex:1;min-width:240px" id="pretest-gaps"><h3>Gaps to focus on</h3><ul>${result.gaps.map(row).join('') || '<li class="text-muted">No gaps found</li>'}</ul></div>
    </div>
    ${skip.length ? `<p class="text-muted">Lighter review suggested for: ${skip.map(l => escapeHtml(lessonTitles[l.lessonId] ?? l.lessonId)).join(', ')}.</p>` : ''}
    <div class="btn-row"><button class="btn btn-primary" onclick="showView('plan')">Go to my plan</button></div>`;
}
