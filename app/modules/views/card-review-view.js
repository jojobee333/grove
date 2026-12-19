/**
 * card-review-view.js
 * v2-aware flashcard review UI: cloze ({{c1::x}} and legacy {{x}}), hint,
 * free-recall-first, extras after reveal, 4-button grading, flag/suspend/leech.
 * HTML generators are pure; reveal/hint helpers touch the DOM.
 */

import { parseClozeText, renderClozeQuestion, renderClozeAnswer, scoreClozeAnswer, isAnkiCloze } from '../cloze.js';
import { GRADES, gradeCard, isLeech } from '../grading.js';
import { compareRecall } from '../retrieval.js';
import { todayKey } from '../card-state.js';

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const br = value => escapeHtml(value).replace(/\r\n|\r|\n/g, '<br>');

/** The text a cloze card is built from (v2 `cloze`, else a cloze-bearing front). */
export function getClozeSource(card) {
  if (card.cloze && /\{\{[^}]*\}\}/.test(card.cloze)) return card.cloze;
  if ((card.type === 'cloze' || isAnkiCloze(card.front)) && /\{\{[^}]*\}\}/.test(card.front ?? '')) return card.front;
  return '';
}

export function isClozeCard(card) {
  return !!getClozeSource(card);
}

function intervalPreview(card, gradeId) {
  try {
    const days = gradeCard(card.sr ?? {}, gradeId).sr.interval;
    return Number.isFinite(days) ? `${days}d` : '';
  } catch {
    return '';
  }
}

export function renderGradeButtons(suggestion = null, card = null) {
  return GRADES.map(g => {
    const preview = card ? intervalPreview(card, g.id) : '';
    return `<button class="rating-btn grade-${g.id}${suggestion === g.id ? ' suggested' : ''}" data-grade="${g.id}" onclick="rateCard('${g.id}')" title="Shortcut: ${g.key}" aria-keyshortcuts="${g.key}">
      <span class="grade-key" aria-hidden="true">${g.key}</span><span class="grade-label">${g.label}</span>${preview ? `<span class="grade-preview"><span class="sr-only"> next review in </span>${preview}</span>` : ''}${suggestion === g.id ? '<span class="grade-suggested"> (suggested)</span>' : ''}
    </button>`;
  }).join('');
}

/** A card that cannot be shown: no question text and no cloze source. */
export function isMalformedCard(card) {
  return !card || (!isClozeCard(card) && !String(card.front ?? '').trim());
}

export function malformedCardHTML(card, session) {
  return `
    <div class="review">
      <div class="review-head"><div><h1>Review</h1><p class="review-label">${escapeHtml(session.label)}</p></div></div>
      <div class="state-panel state-error" role="alert" id="fc">
        <p class="state-title"><span aria-hidden="true">⚠</span> This card can't be shown</p>
        <p>Card ${escapeHtml(card?.id ?? '(unknown)')} has no question text. Skip it and keep reviewing; fix it in the course source.</p>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" id="skip-card-btn" onclick="skipCard()">Skip card</button>
          <button type="button" class="btn" onclick="resetCardSession()">Exit review</button>
        </div>
      </div>
    </div>`;
}

export function sessionCompleteHTML(session) {
  const dates = session.queue.map(c => c.sr?.next_review).filter(Boolean).sort();
  const next = dates[0];
  return `
    <div class="review">
      <h1>Review complete</h1>
      <div class="state-panel state-success" role="status">
        <p class="state-title"><span aria-hidden="true">✓</span> Well done: ${session.queue.length} ${session.queue.length === 1 ? 'card' : 'cards'} reviewed</p>
        <p>${escapeHtml(session.label || 'This module')}.${next ? ` Next card due ${escapeHtml(next)}.` : ''}</p>
        <div class="btn-row">
          <button class="btn btn-primary" id="restart-session-btn" onclick="restartCardSession()">Review module again</button>
          <button class="btn" onclick="resetCardSession()">Choose another module</button>
        </div>
      </div>
    </div>`;
}

/** Status line for the deck list: nothing due, or how many are. */
export function cardsDueStatusHTML(dueCount, cards = []) {
  if (dueCount > 0) return '';
  const next = (cards ?? []).map(c => c.sr?.next_review).filter(Boolean).sort().find(d => d >= todayKey());
  return `<div class="state-panel state-success" role="status"><p class="state-title"><span aria-hidden="true">✓</span> All caught up</p><p>${next ? `Next card due ${escapeHtml(next)}.` : 'No cards are due right now.'} Browse the decks below or try a speed round.</p></div>`;
}

function renderExtras(card) {
  const rows = [
    ['Why', card.extra],
    ['Example', card.example],
    ['Mnemonic', card.mnemonic],
  ].filter(([, v]) => v && String(v).trim());
  if (!rows.length) return '';
  return `<div class="gc-extras">${rows.map(([k, v]) => `<div class="gc-extra gc-extra-${k.toLowerCase()}"><strong>${k}:</strong> ${br(v)}</div>`).join('')}</div>`;
}

/** Answer panel contents shown after reveal. */
export function renderAnswerHTML(card, { recallText = '', recall = null } = {}) {
  const compare = recall ? `
    <div class="gc-compare" data-suggestion="${recall.suggestion}">
      <div class="fc-label">Your answer</div>
      <div class="gc-typed">${recallText ? br(recallText) : '<em>(nothing typed)</em>'}</div>
      <div class="text-muted" style="font-size:12px;margin-top:6px">${recall.matched.length}/${recall.matched.length + recall.missed.length} key terms recalled${recall.missed.length ? ` · missed: ${escapeHtml(recall.missed.slice(0, 8).join(', '))}` : ''}</div>
    </div>` : '';
  const hasBack = card.back && String(card.back).trim();
  const answer = hasBack
    ? `<div class="fc-label" style="margin-top:12px">Answer</div><div class="fc-text gc-answer-text">${br(card.back)}</div>`
    : '';
  return `${compare}${answer}${renderExtras(card)}`;
}

/**
 * Full review-card screen.
 * @param {object} card
 * @param {{ label: string, current: number, queue: Array }} session
 * @param {{ settings?: object, meta?: object, confidenceHTML?: string }} ctx
 */
export function renderReviewCardHTML(card, session, ctx = {}) {
  const settings = ctx.settings ?? {};
  const meta = ctx.meta ?? {};
  const source = getClozeSource(card);
  const cloze = !!source;
  const recallMode = !!settings.freeRecall && !cloze;
  const leech = isLeech(card.sr);

  const badges = [
    `<span class="badge badge-gray">${escapeHtml(card.module ?? '')}</span>`,
    `<span class="badge badge-gray">${escapeHtml(card.type ?? 'basic')}</span>`,
    leech ? '<span class="badge badge-red" data-testid="leech-badge" title="Failed 4+ times: consider rewording or suspending">leech</span>' : '',
    meta.flagged ? '<span class="badge badge-amber" data-testid="flag-badge">flagged</span>' : '',
  ].join(' ');

  let face;
  if (cloze) {
    const count = parseClozeText(source).length;
    const inputs = Array.from({ length: count }, (_, i) =>
      `<input id="cloze-input-${i}" class="cloze-input" placeholder="blank ${i + 1}" autocomplete="off" spellcheck="false">`
    ).join('');
    face = `
      <div class="fc-label">Fill in the blank${count !== 1 ? 's' : ''}</div>
      <div class="fc-text" id="gc-question">${renderClozeQuestion(escapeHtml(source))}</div>
      <div class="gc-cloze-inputs">${inputs}</div>`;
  } else {
    face = `
      <div class="fc-label">Question${recallMode ? ' · recall it before revealing' : ''}</div>
      <div class="fc-text" id="gc-question">${br(card.front)}</div>
      ${recallMode ? '<textarea id="recall-input" class="gc-recall" rows="3" placeholder="Type what you remember, then reveal…"></textarea>' : ''}`;
  }

  const hintBtn = card.hint && String(card.hint).trim()
    ? '<button class="btn" id="hint-btn" onclick="showCardHint()" title="Using a hint caps this review at Hard"><span aria-hidden="true">💡</span> Hint</button>'
    : '';
  const total = session.queue.length;
  const position = session.current + 1;
  const revealLabel = cloze ? 'Check answer' : recallMode ? 'Reveal & compare' : 'Show answer';
  const meta2 = [card.module, card.type ?? 'basic'].filter(Boolean).join(' · ');

  return `
    <div class="review">
      <div class="review-head">
        <div>
          <h1>Review</h1>
          <p class="review-label">${escapeHtml(session.label)}</p>
        </div>
        <div class="review-meta">
          <span class="fc-progress" id="review-position">${position} / ${total}</span>
          <button type="button" class="btn btn-sm" id="review-exit-btn" onclick="resetCardSession()" title="Exit review (Escape)" aria-keyshortcuts="Escape">Exit <span class="kbd" aria-hidden="true">Esc</span></button>
        </div>
      </div>
      <div class="progress-bar review-bar" role="progressbar" aria-label="Review progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${session.current}"><div class="progress-fill" style="width:${Math.round(session.current / total * 100)}%"></div></div>
      ${ctx.confidenceHTML ?? ''}
      <div class="gc-card" id="fc" role="group" aria-label="Card ${position} of ${total}: ${escapeHtml(meta2)}">
        <div class="gc-badges">${badges}</div>
        ${face}
        <div class="gc-hint" id="gc-hint" style="display:none"><strong>Hint:</strong> ${br(card.hint)}</div>
        <div id="gc-answer" class="gc-answer" role="region" aria-label="Answer" aria-live="polite" tabindex="-1" style="display:none"></div>
        <div class="fc-source">${escapeHtml(card.source_ref ?? '')}</div>
      </div>
      <div class="rating-row reveal-row" id="reveal-row">
        ${hintBtn}
        <button class="btn btn-primary btn-lg" id="reveal-btn" onclick="flipCard(event)" aria-keyshortcuts="Space">${revealLabel} <span class="kbd" aria-hidden="true">Space</span></button>
      </div>
      <div id="rating-row" style="display:none" class="rating-row grade-bar" role="group" aria-label="Grade your recall (keys 1 to 4)">${renderGradeButtons(null, card)}</div>
      <div class="gc-tools">
        <button class="btn btn-sm" id="flag-btn" onclick="toggleFlagForm()">${meta.flagged ? '⚑ Edit flag' : '⚑ Flag bad card'}</button>
        <button class="btn btn-sm" id="suspend-btn" onclick="suspendCurrentCard()">${leech ? 'Suspend leech' : 'Suspend card'}</button>
      </div>
      <div id="flag-form" class="gc-flag-form" style="display:none">
        <label class="sr-only" for="flag-note">What is wrong with this card?</label>
        <input id="flag-note" class="cloze-input" style="width:60%" placeholder="What is wrong with this card? (ambiguous, wrong, too vague…)" value="${escapeHtml(meta.flagNote ?? '')}">
        <button class="btn btn-sm btn-primary" onclick="saveCardFlag()">Save flag</button>
        ${meta.flagged ? '<button class="btn btn-sm" onclick="clearCardFlag()">Remove flag</button>' : ''}
      </div>
    </div>
  `;
}

/** Reveal the answer for the current card; returns false if already revealed. */
export function revealCard(cardSession) {
  const card = cardSession.queue[cardSession.current];
  if (!card || cardSession.flipped) return false;
  const answerEl = document.getElementById('gc-answer');
  const q = document.getElementById('gc-question');
  let recall = null;
  let recallText = '';

  const source = getClozeSource(card);
  if (source) {
    const results = parseClozeText(source).map((expected, i) => {
      const el = document.getElementById(`cloze-input-${i}`);
      return scoreClozeAnswer(el ? el.value : '', expected);
    });
    cardSession.lastCardCorrect = results.every(Boolean);
    if (q) {
      q.innerHTML = renderClozeAnswer(escapeHtml(source)).replace(/\[\[([^\]]*)\]\]/g, (_, ans, offset, full) => {
        const idx = (full.slice(0, offset).match(/\[\[/g) || []).length;
        return `<span class="cloze-reveal ${results[idx] ? 'cloze-ok' : 'cloze-bad'}">${ans}</span>`;
      });
    }
    document.querySelectorAll('.cloze-input').forEach(el => { el.disabled = true; });
  } else {
    const input = document.getElementById('recall-input');
    if (input) {
      recallText = input.value;
      recall = compareRecall(recallText, card.back);
      input.disabled = true;
    }
  }

  if (answerEl) {
    answerEl.innerHTML = renderAnswerHTML(card, { recallText, recall });
    answerEl.style.display = 'block';
  }
  const reveal = document.getElementById('reveal-row');
  if (reveal) reveal.style.display = 'none';
  const rr = document.getElementById('rating-row');
  if (rr) {
    rr.style.display = 'flex';
    if (recall) rr.innerHTML = renderGradeButtons(recall.suggestion, card);
  }
  cardSession.flipped = true;
  // The reveal button disappears; keep keyboard and screen-reader users on the answer
  answerEl?.focus({ preventScroll: true });
  return true;
}

/** Show the hint and record that it was used (caps the grade at Hard). */
export function showHint(cardSession) {
  const el = document.getElementById('gc-hint');
  if (el) el.style.display = 'block';
  cardSession.hintUsed = true;
  const btn = document.getElementById('hint-btn');
  if (btn) btn.disabled = true;
}
