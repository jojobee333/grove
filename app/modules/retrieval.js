/**
 * Free-recall helpers: the learner types an answer first, then self-compares.
 * Pure functions — overlap is a hint to support self-grading, not an auto-grade.
 */

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'is', 'are', 'it', 'its', 'for', 'on', 'that', 'this',
  'with', 'as', 'by', 'be', 'at', 'from', 'was', 'were', 'which', 'can', 'will',
]);

export function keyTerms(text) {
  const terms = String(text ?? '')
    .toLowerCase()
    .replace(/<[^>]*>/g, ' ')
    .split(/[^a-z0-9_+#]+/)
    .filter(t => t.length > 2 && !STOPWORDS.has(t));
  return [...new Set(terms)];
}

/**
 * Compare a typed recall attempt against the expected answer.
 * @returns {{ matched: string[], missed: string[], coverage: number, suggestion: 'again'|'hard'|'good'|'easy', empty: boolean }}
 */
export function compareRecall(typed, expected) {
  const want = keyTerms(expected);
  const got = new Set(keyTerms(typed));
  const matched = want.filter(t => got.has(t));
  const missed = want.filter(t => !got.has(t));
  const coverage = want.length ? matched.length / want.length : 0;
  const empty = got.size === 0;
  let suggestion = 'again';
  if (!empty && coverage >= 0.8) suggestion = 'good';
  else if (!empty && coverage >= 0.4) suggestion = 'hard';
  return { matched, missed, coverage, suggestion, empty };
}

/**
 * Split a lesson retrieval-practice list item into prompt and hidden answer.
 * Recognises "Answer:" / "A:" separators; otherwise the whole text is the prompt.
 * @param {string} text
 * @returns {{ prompt: string, answer: string }}
 */
export function splitQuestionAnswer(text) {
  const m = /^([\s\S]*?)\s*(?:\*\*)?\b(?:Answer|A)\s*:(?:\*\*)?\s*([\s\S]+)$/i.exec(String(text ?? '').trim());
  if (!m || !m[1].trim()) return { prompt: String(text ?? '').trim(), answer: '' };
  return { prompt: m[1].trim(), answer: m[2].trim() };
}
