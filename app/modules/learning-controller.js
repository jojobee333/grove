/**
 * learning-controller.js
 * Thin glue between app state and the learning-science modules/views
 * (card tools, pretest, outcomes, planner, Anki export). Keeps app.js small:
 * app.js supplies state accessors and exposes the returned handlers on window.
 */

import { interleaveCards } from './interleave.js';
import { gradeToQuality } from './grading.js';
import { getSettings, updateSettings, setSuspended, flagCard, listFlagged, applyDailyLimits, recordReview, getCardMeta, isSuspended } from './card-state.js';
import { scorePretest, applyPretestToMastery, buildPretestRecord, classifyLessons, hasPretest } from './pretest.js';
import { recordStudyDay, summarizeToday } from './planner.js';
import { buildAnkiText, ankiFilename } from './anki-text-export.js';
import { showHint, escapeHtml } from './views/card-review-view.js';
import { renderCardToolsHTML } from './views/card-tools-view.js';
import { renderOutcomesSectionHTML, renderModuleOverviewHTML } from './views/outcomes-view.js';
import { renderPretestOfferHTML, renderPretestHTML, renderPretestResultHTML } from './views/pretest-view.js';
import { renderStudyPlanHTML } from './views/study-plan-view.js';
import { enhanceRetrievalPractice } from './views/retrieval-view.js';

export function downloadText(filename, content, type = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

/**
 * @param {{ getState: () => { course, cards, progress, bundle, cardSession, concepts }, save: () => void, rerenderCards: () => void, renderCard: () => void, renderPlan: () => void }} deps
 */
export function createLearningController({ getState, save, rerenderCards, renderCard, renderPlan }) {
  let pretestAnswers = {};

  const meta = () => getState().progress.cardMeta ?? {};
  const markStudied = () => { const { progress } = getState(); progress.studyDays = recordStudyDay(progress.studyDays); };

  return {
    /** Context for the card review view. */
    cardViewContext() {
      const { progress, cardSession } = getState();
      const card = cardSession.queue[cardSession.current];
      return { settings: getSettings(progress), meta: card ? getCardMeta(meta(), card.id) : {} };
    },

    /** Apply suspension, daily limits and interleaving to a due/full queue. */
    buildSessionQueue(queue, { applyLimits = true } = {}) {
      const { progress } = getState();
      const settings = getSettings(progress);
      let q = applyLimits ? applyDailyLimits(queue, progress) : queue.filter(c => !isSuspended(progress.cardMeta, c.id));
      q = settings.interleave === false ? [...q].sort(() => Math.random() - 0.5) : interleaveCards(q, { seed: Date.now() % 100000 });
      return q;
    },

    /** Record daily counters + study day after a grade. */
    afterCardRated(wasNew) {
      const { progress } = getState();
      progress.daily = recordReview(progress.daily, wasNew);
      markStudied();
    },
    markStudied,
    gradeToQuality,

    cardToolsHTML() {
      const { course, cards, progress } = getState();
      return renderCardToolsHTML({
        settings: getSettings(progress),
        today: summarizeToday({ course, cards, progress }),
        suspended: Object.values(progress.cardMeta ?? {}).filter(m => m.suspended).length,
        flagged: listFlagged(progress.cardMeta),
        slug: course?.slug,
      });
    },

    planExtrasHTML() {
      const { course, cards, progress, bundle } = getState();
      return renderPretestOfferHTML(bundle, progress) + renderStudyPlanHTML({ course, cards: cards ?? [], progress });
    },

    outcomesHTML() {
      const { course, progress } = getState();
      return renderOutcomesSectionHTML(course, progress);
    },

    decorateModule(module) {
      const { course, progress } = getState();
      const html = renderModuleOverviewHTML(module, course, progress, { freeRecall: true });
      if (!html) return;
      const anchor = document.getElementById('main')?.querySelector('h2');
      if (anchor) anchor.insertAdjacentHTML('beforebegin', html);
    },

    decorateLesson() {
      enhanceRetrievalPractice(document.getElementById('lesson-body'));
    },

    // ── window handlers ───────────────────────────────────
    updateCardSettings() {
      const { progress } = getState();
      const val = id => document.getElementById(id);
      progress.settings = updateSettings(progress.settings, {
        newPerDay: val('set-new-per-day')?.value,
        reviewsPerDay: val('set-reviews-per-day')?.value,
        freeRecall: !!val('set-free-recall')?.checked,
        interleave: !!val('set-interleave')?.checked,
      });
      save();
      rerenderCards();
    },

    showCardHint() { showHint(getState().cardSession); },

    toggleFlagForm() {
      const form = document.getElementById('flag-form');
      if (form) form.style.display = form.style.display === 'none' ? 'block' : 'none';
    },

    saveCardFlag() {
      const { progress, cardSession } = getState();
      const card = cardSession.queue[cardSession.current];
      if (!card) return;
      progress.cardMeta = flagCard(meta(), card.id, document.getElementById('flag-note')?.value ?? '', true);
      save();
      document.getElementById('flag-form').style.display = 'none';
      const btn = document.getElementById('flag-btn');
      if (btn) btn.textContent = '⚑ Edit flag';
      const badges = document.querySelector('.gc-badges');
      if (badges && !badges.querySelector('[data-testid="flag-badge"]')) {
        badges.insertAdjacentHTML('beforeend', ' <span class="badge badge-amber" data-testid="flag-badge">flagged</span>');
      }
    },

    clearCardFlag() {
      const { progress, cardSession } = getState();
      const card = cardSession.queue[cardSession.current];
      if (!card) return;
      progress.cardMeta = flagCard(meta(), card.id, '', false);
      save();
      document.getElementById('flag-form').style.display = 'none';
      document.querySelector('[data-testid="flag-badge"]')?.remove();
      const btn = document.getElementById('flag-btn');
      if (btn) btn.textContent = '⚑ Flag bad card';
    },

    suspendCurrentCard() {
      const { progress, cardSession } = getState();
      const card = cardSession.queue[cardSession.current];
      if (!card) return;
      progress.cardMeta = setSuspended(meta(), card.id, true);
      save();
      cardSession.queue.splice(cardSession.current, 1);
      cardSession.flipped = false;
      cardSession.hintUsed = false;
      cardSession.lastCardCorrect = null;
      renderCard();
    },

    unsuspendAllCards() {
      const { progress } = getState();
      for (const id of Object.keys(progress.cardMeta ?? {})) progress.cardMeta = setSuspended(progress.cardMeta, id, false);
      save();
      rerenderCards();
    },

    exportCardFeedback() {
      const { course, cards, progress } = getState();
      const byId = new Map((cards ?? []).map(c => [c.id, c]));
      const flagged = listFlagged(progress.cardMeta).map(f => ({
        ...f,
        guid: byId.get(f.id)?.guid ?? null,
        front: byId.get(f.id)?.front ?? '',
        back: byId.get(f.id)?.back ?? '',
      }));
      downloadText(`${course?.slug || 'grove'}-card-feedback.json`, JSON.stringify({ slug: course?.slug, flagged }, null, 2), 'application/json');
    },

    exportAnkiPlainText() {
      const { course, cards, progress } = getState();
      const checked = id => !!document.getElementById(id)?.checked;
      const out = buildAnkiText(course, cards ?? [], {
        cardMeta: progress.cardMeta,
        includeSuspended: checked('anki-inc-suspended'),
        includeFlagged: checked('anki-inc-flagged'),
      });
      if (!out.count) {
        alert('No cards available to export.');
        return;
      }
      downloadText(ankiFilename(course), out.content);
    },

    saveRetro(moduleId, index, value) {
      const { progress } = getState();
      const retros = (progress.retros ??= {});
      const list = [...(retros[moduleId] ?? [])];
      list[index] = value;
      retros[moduleId] = list;
      save();
    },

    // ── pretest ───────────────────────────────────────────
    startPretest() {
      const { bundle } = getState();
      if (!hasPretest(bundle)) return;
      pretestAnswers = {};
      document.getElementById('main').innerHTML = renderPretestHTML(bundle.pretest, pretestAnswers);
    },

    pretestSelect(qid, key) {
      pretestAnswers[qid] = key;
      document.querySelectorAll(`[id^="pt-${qid}-"]`).forEach(el => el.classList.remove('selected'));
      document.getElementById(`pt-${qid}-${key}`)?.classList.add('selected');
    },

    submitPretest() {
      const { bundle, progress, concepts, course } = getState();
      const result = scorePretest(bundle.pretest, pretestAnswers);
      progress.conceptMastery = applyPretestToMastery(progress.conceptMastery, result);
      progress.pretest = buildPretestRecord(result);
      progress.pretestDismissed = false;
      save();
      const conceptTitles = Object.fromEntries((concepts?.concepts ?? []).map(c => [c.id, c.title]));
      const lessonTitles = Object.fromEntries((course.modules ?? []).flatMap(m => m.lessons ?? []).map(l => [l.id, l.title]));
      document.getElementById('main').innerHTML = renderPretestResultHTML(result, {
        conceptTitles, lessonTitles, lessonClasses: classifyLessons(course, progress.pretest),
      });
    },

    dismissPretest() {
      getState().progress.pretestDismissed = true;
      save();
      renderPlan();
    },

    escapeHtml,
  };
}
