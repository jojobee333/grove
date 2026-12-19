/**
 * Diagnostic pretest scoring. Pure functions.
 * Pretest shape matches a quiz: { title?, questions: [{ id, type:'mcq', options, correct, concepts|concept }] }
 */

export const KNOWN_THRESHOLD = 0.7;
const KEYS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export function normalizeCorrect(q) {
  return typeof q.correct === 'number' ? KEYS[q.correct] : q.correct;
}

export function questionConcepts(q) {
  if (Array.isArray(q.concepts) && q.concepts.length) return q.concepts;
  if (q.concept) return [q.concept];
  return [];
}

export function hasPretest(bundle) {
  return Array.isArray(bundle?.pretest?.questions) && bundle.pretest.questions.length > 0;
}

/**
 * Score a pretest by concept.
 * @param {{ questions: object[] }} pretest
 * @param {Record<string,string>} answers - { questionId: chosenKey }; unanswered counts as wrong
 * @returns {{ correct: number, total: number, score: number, byConcept: Record<string,{correct:number,total:number,ratio:number,status:'known'|'gap'}>, known: string[], gaps: string[] }}
 */
export function scorePretest(pretest, answers = {}) {
  const questions = (pretest?.questions ?? []).filter(q => (q.type ?? 'mcq') === 'mcq');
  const byConcept = {};
  let correct = 0;

  for (const q of questions) {
    const ok = answers[q.id] !== undefined && answers[q.id] === normalizeCorrect(q);
    if (ok) correct++;
    for (const cid of questionConcepts(q)) {
      const slot = (byConcept[cid] ??= { correct: 0, total: 0, ratio: 0, status: 'gap' });
      slot.total++;
      if (ok) slot.correct++;
    }
  }

  for (const slot of Object.values(byConcept)) {
    slot.ratio = slot.total ? slot.correct / slot.total : 0;
    slot.status = slot.ratio >= KNOWN_THRESHOLD ? 'known' : 'gap';
  }

  const known = Object.keys(byConcept).filter(c => byConcept[c].status === 'known');
  const gaps = Object.keys(byConcept).filter(c => byConcept[c].status === 'gap');
  const total = questions.length;
  return { correct, total, score: total ? correct / total : 0, byConcept, known, gaps };
}

/**
 * Seed concept mastery from a pretest result: known concepts start high
 * (never lowering existing mastery), gaps are left untouched.
 */
export function applyPretestToMastery(mastery, result) {
  const next = { ...(mastery ?? {}) };
  for (const cid of result?.known ?? []) {
    next[cid] = Math.max(next[cid] ?? 0, 0.7);
  }
  return next;
}

/** Compact record stored in progress.pretest. */
export function buildPretestRecord(result, now = new Date()) {
  return { date: now.toISOString(), score: result.score, known: result.known, gaps: result.gaps };
}

/**
 * Lessons whose every taught concept is known can be skipped or lightly reviewed.
 * @returns {Array<{ lessonId: string, status: 'skip'|'review'|'learn' }>}
 */
export function classifyLessons(course, record) {
  if (!record) return [];
  const known = new Set(record.known ?? []);
  const gaps = new Set(record.gaps ?? []);
  const out = [];
  for (const m of course?.modules ?? []) {
    for (const l of m.lessons ?? []) {
      const cs = l.teaches_concepts ?? [];
      if (!cs.length) continue;
      const allKnown = cs.every(c => known.has(c));
      const anyGap = cs.some(c => gaps.has(c));
      out.push({ lessonId: l.id, status: allKnown ? 'skip' : anyGap ? 'learn' : 'review' });
    }
  }
  return out;
}
