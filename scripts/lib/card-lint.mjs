// Flashcard lint rules (see rebuild contract). Pure functions, zero deps.

const STOPWORDS = new Set(
  'a an the is are was were be been being of in on at to for and or but not no it its this that these those with by as from into than then so if do does did can will should has have had'.split(' ')
);

const CONTEXT_REFS = [
  /\bthe text\b/i, /\bthe lesson\b/i, /\b(as|see) above\b/i, /\bthis module\b/i,
  /\baccording to (the|this) (text|author|passage|lesson|research)\b/i,
  /\bthe author\b/i, /\bthe passage\b/i, /\bin the research\b/i,
];

const YESNO_OPENER = /^\s*(is|are|does|do|did|can|could|will|would|should|was|were|has|have|had)\b/i;
const PRONOUN_ONLY = /^\s*(what|why|how|when|where|who)\s+(does|do|did|is|are|was|were|can|will)\s+(it|this|that|they|these|those|he|she)\b/i;
const CLOZE_V2 = /\{\{c(\d+)::([\s\S]*?)(?:::[\s\S]*?)?\}\}/g;
const CLOZE_V1 = /\{\{(?!c\d+::)([^{}]+?)\}\}/g;

export const wordCount = (s) => (String(s ?? '').trim().match(/\S+/g) || []).length;
export const normalizeText = (s) =>
  String(s ?? '').toLowerCase().replace(/\{\{c\d+::([\s\S]*?)(?:::[\s\S]*?)?\}\}/g, '$1')
    .replace(/[`*_]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

export function clozeDeletions(text) {
  const t = String(text ?? '');
  const v2 = [...t.matchAll(CLOZE_V2)].map((m) => ({ n: Number(m[1]), text: m[2], v1: false }));
  if (v2.length) return v2;
  return [...t.matchAll(CLOZE_V1)].map((m, i) => ({ n: i + 1, text: m[1], v1: true }));
}

function listItems(back) {
  const lines = String(back ?? '').split(/\r?\n/).filter((l) => /^\s*(?:[-*•]|\d+[.)])\s+/.test(l));
  if (lines.length) return lines.length;
  const commas = String(back ?? '').split(/,|;/).length;
  return commas >= 6 ? commas : 0;
}

export function lintCard(card, ctx = {}) {
  const errors = [];
  const warnings = [];
  const err = (rule, message) => errors.push({ rule, message });
  const warn = (rule, message) => warnings.push({ rule, message });

  const type = String(card.type ?? 'basic');
  const isCloze = type === 'cloze';
  const front = String(card.front ?? '').trim();
  const back = String(card.back ?? '').trim();
  const clozeText = String(card.cloze ?? '').trim() || front;

  if (!front) err('empty-front', 'Front is empty');
  if (!back && !(isCloze && (card.extra || card.cloze))) err('empty-back', 'Back is empty');

  const stem = isCloze ? clozeText : front;
  const hit = CONTEXT_REFS.find((r) => r.test(stem));
  if (hit) err('source-reference', `${isCloze ? 'Cloze text' : 'Front'} references source context ("${stem.match(hit)[0]}")`);

  if (front.length > 220) err('front-too-long', `Front is ${front.length} chars (max 220)`);
  if (wordCount(back) > 60) err('back-too-long', `Back is ${wordCount(back)} words (hard cap 60)`);
  else if (wordCount(back) > 25) warn('back-long', `Back is ${wordCount(back)} words (ideal <= 25)`);

  if ((front.match(/\?/g) || []).length > 1) err('multiple-questions', 'Front contains more than one question');

  if (!isCloze && YESNO_OPENER.test(front) && !/\b(or|why|how)\b/i.test(front) && /^\s*(yes|no)\b/i.test(back)) {
    err('yes-no', 'Yes/no question; rephrase to require recall');
  }

  if (PRONOUN_ONLY.test(front) && wordCount(front) <= 6) err('ambiguous-pronoun', 'Front is a pronoun-only question');

  if (isCloze) {
    const dels = clozeDeletions(stem);
    if (!dels.length) err('cloze-no-deletion', 'Cloze card has no {{cN::...}} deletion');
    else {
      if (dels.some((d) => d.v1)) warn('cloze-v1-syntax', 'Uses {{term}} syntax; exporter converts it to {{cN::term}}');
      if (dels.some((d) => d.n > 9)) err('cloze-number-too-high', 'Cloze numbers above 9 are not allowed (use c1-c9)');
      if (dels.length > 3) err('cloze-too-many', `Cloze has ${dels.length} deletions (max 3)`);
      const trivial = dels.every((d) => {
        const toks = normalizeText(d.text).split(' ').filter(Boolean);
        return !toks.length || toks.every((t) => STOPWORDS.has(t) || t.length < 2);
      });
      if (trivial) err('cloze-trivial', 'Cloze deletes only a stopword/trivial token');
    }
  }

  if (!isCloze && back.length >= 4) {
    const nf = normalizeText(front);
    const nb = normalizeText(back);
    if (nb.length >= 4 && ` ${nf} `.includes(` ${nb} `)) err('answer-leak', 'Answer text appears inside the front');
  }

  if (ctx.seenFronts) {
    const key = normalizeText(isCloze ? clozeText : front);
    if (key) {
      if (ctx.seenFronts.has(key)) err('duplicate-front', `Duplicate front (also ${ctx.seenFronts.get(key)})`);
      else ctx.seenFronts.set(key, card.id ?? '?');
    }
  }
  if (ctx.seenGuids && card.guid) {
    if (ctx.seenGuids.has(card.guid)) err('duplicate-guid', `Duplicate guid (also ${ctx.seenGuids.get(card.guid)})`);
    else ctx.seenGuids.set(card.guid, card.id ?? '?');
  }

  if (/^\s*what\s+(is|are)\s+(it|this|that)\b/i.test(front)) warn('no-domain-noun', 'Front lacks a domain noun/concept');
  if (!isCloze && listItems(back) > 5) warn('long-list', `Answer lists ${listItems(back)} items; consider splitting`);
  if (['basic', 'definition'].includes(type) && /^\s*(what\s+(is|are)|define)\b/i.test(front) && wordCount(back) <= 12 && wordCount(front) > 3) {
    warn('cloze-fits', 'Short definition; a cloze may work better');
  }
  if (['application', 'contrast', 'misconception'].includes(type) && !String(card.extra ?? '').trim()) {
    warn('missing-extra', `${type} card has no "extra" elaboration`);
  }
  return { errors, warnings };
}

export function lintDeck(cards) {
  const ctx = { seenFronts: new Map(), seenGuids: new Map() };
  const perCard = {};
  const errors = [];
  const warnings = [];
  const byRule = {};
  let failing = 0;
  const bump = (rule, k) => { (byRule[rule] ||= { errors: 0, warnings: 0 })[k]++; };
  cards.forEach((card, i) => {
    const id = card.id ?? `#${i + 1}`;
    const r = lintCard(card, ctx);
    perCard[id] = r;
    if (r.errors.length) failing++;
    for (const e of r.errors) { errors.push({ card: id, ...e }); bump(e.rule, 'errors'); }
    for (const w of r.warnings) { warnings.push({ card: id, ...w }); bump(w.rule, 'warnings'); }
  });
  const stats = {
    total: cards.length,
    failing,
    passing: cards.length - failing,
    withWarnings: Object.values(perCard).filter((r) => r.warnings.length).length,
    errorCount: errors.length,
    warningCount: warnings.length,
    byRule,
  };
  return { errors, warnings, perCard, stats };
}
