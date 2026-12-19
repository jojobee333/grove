/**
 * Cloze card logic.
 * Pure functions — no DOM access, no globals, no side effects.
 *
 * Cloze syntax: text contains one or more {{answer}} markers.
 *
 * Example:
 *   '{{Python}} uses {{indentation}} to define blocks'
 *   blanks: ['Python', 'indentation']
 *   question: '_____ uses _____ to define blocks'
 *   answer:   '[[Python]] uses [[indentation]] to define blocks'
 */

const BLANK_PATTERN = /\{\{([^}]*)\}\}/g;

/**
 * Extract all blank values from a cloze text string.
 * @param {string} text
 * @returns {string[]}
 */
export function parseClozeText(text) {
  const blanks = [];
  let match;
  const re = new RegExp(BLANK_PATTERN.source, 'g');
  while ((match = re.exec(text)) !== null) {
    blanks.push(parseBlank(match[1]).answer);
  }
  return blanks;
}

const ANKI_BLANK = /^c\d+::([\s\S]*?)(?:::([\s\S]*))?$/;

/**
 * Split raw blank content into answer/hint. Handles Anki-style `c1::answer::hint`
 * and legacy plain `answer` blanks.
 * @param {string} raw
 * @returns {{ answer: string, hint: string, anki: boolean }}
 */
export function parseBlank(raw) {
  const m = ANKI_BLANK.exec(raw);
  if (!m) return { answer: raw, hint: '', anki: false };
  return { answer: m[1], hint: m[2] ?? '', anki: true };
}

/**
 * True when the text uses Anki-style {{cN::...}} deletions.
 * @param {string} text
 * @returns {boolean}
 */
export function isAnkiCloze(text) {
  return /\{\{c\d+::/.test(text ?? '');
}

/**
 * Render the question form of a cloze text — replaces {{answer}} with _____.
 * @param {string} text
 * @returns {string}
 */
export function renderClozeQuestion(text) {
  return text.replace(new RegExp(BLANK_PATTERN.source, 'g'), (_, raw) => {
    const b = parseBlank(raw);
    if (!b.anki) return '_____';
    return b.hint ? `[${b.hint}]` : '[...]';
  });
}

/**
 * Render the revealed form of a cloze text — replaces {{answer}} with [[answer]].
 * @param {string} text
 * @returns {string}
 */
export function renderClozeAnswer(text) {
  return text.replace(new RegExp(BLANK_PATTERN.source, 'g'), (_, raw) => `[[${parseBlank(raw).answer}]]`);
}

/**
 * Score a single cloze blank answer.
 * Case-insensitive, trims whitespace. Returns false for empty input.
 * @param {string} userInput
 * @param {string} expected
 * @returns {boolean}
 */
export function scoreClozeAnswer(userInput, expected) {
  const cleaned = userInput.trim();
  if (!cleaned) return false;
  return cleaned.toLowerCase() === expected.trim().toLowerCase();
}

/**
 * Score all blanks in a multi-gap cloze card.
 * @param {string[]} userAnswers  - user's answer for each blank, in order
 * @param {string[]} expectedBlanks - expected values from parseClozeText
 * @returns {boolean[]}
 */
export function scoreAllBlanks(userAnswers, expectedBlanks) {
  return expectedBlanks.map((expected, i) => scoreClozeAnswer(userAnswers[i] ?? '', expected));
}
