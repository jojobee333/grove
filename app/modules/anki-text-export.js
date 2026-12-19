/**
 * Client-side Anki "Notes in Plain Text" export. Pure functions.
 *
 * Columns (tab separated):
 *   1 guid · 2 notetype · 3 deck · 4-9 note fields · 10 tags
 * "Grove Basic":  Front, Back, Extra, Example, Source, Concept
 * "Grove Cloze":  Text, Extra, Example, Source, Concept   (column 9 left empty)
 * Deck: Grove::<Course Title>::<Mx Module title>
 */

export const NOTETYPE_BASIC = 'Grove Basic';
export const NOTETYPE_CLOZE = 'Grove Cloze';
export const FIELD_COLUMNS = 6;
export const TAGS_COLUMN = 4 + FIELD_COLUMNS;

export const ANKI_SYNC_HELP = 'For a real .apkg with automated import, run: npm run anki:sync -- <slug>';

/** Escape a field for HTML-mode Anki import: HTML-escape, newlines → <br>, no tabs. */
export function escapeField(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\r\n|\r|\n/g, '<br>')
    .replace(/\t/g, ' ');
}

function sanitizeTag(tag) {
  return String(tag ?? '').trim().replace(/\s+/g, '_').replace(/[\t"]/g, '');
}

function deckPart(value) {
  return String(value ?? '').replace(/::/g, ':').replace(/[\t\r\n]+/g, ' ').trim();
}

export function deckName(course, module, moduleId) {
  const title = deckPart(course?.title || course?.slug || 'Course');
  const mod = module ? `${module.id} ${deckPart(module.title)}`.trim() : (moduleId || 'General');
  return `Grove::${title}::${mod}`;
}

export function clozeText(card) {
  if (card.cloze) return card.cloze;
  return /\{\{c\d+::/.test(card.front ?? '') ? card.front : '';
}

export function isClozeCard(card) {
  return card.type === 'cloze' && !!clozeText(card);
}

/** Stable fallback guid for v1 cards lacking `guid` (FNV-1a over slug+id). */
export function fallbackGuid(slug, cardId) {
  let h = 0x811c9dc5;
  const s = `${slug}|${cardId}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `g${h.toString(36)}${s.length.toString(36)}`.padEnd(10, 'x');
}

function noteTags(card, course) {
  const base = [
    course?.slug ? `grove-${course.slug}` : 'grove',
    ...(Array.isArray(card.tags) ? card.tags : []),
    card.module ? `module-${card.module}` : '',
    card.type ? `type-${card.type}` : '',
    card.flagged ? 'grove-flagged' : '',
  ];
  return [...new Set(base.map(sanitizeTag).filter(Boolean))].join(' ');
}

/**
 * Build one export row (array of columns) for a card.
 */
export function cardToRow(card, course) {
  const module = (course?.modules ?? []).find(m => m.id === card.module);
  const cloze = isClozeCard(card);
  const common = [escapeField(card.extra), escapeField(card.example), escapeField(card.source_ref), escapeField(card.concept ?? (card.concepts ?? [])[0])];
  const fields = cloze
    ? [escapeField(clozeText(card)), ...common]
    : [escapeField(card.front), escapeField(card.back), ...common];
  while (fields.length < FIELD_COLUMNS) fields.push('');
  return [
    card.guid || fallbackGuid(course?.slug ?? 'grove', card.id),
    cloze ? NOTETYPE_CLOZE : NOTETYPE_BASIC,
    deckName(course, module, card.module),
    ...fields,
    noteTags(card, course),
  ];
}

/**
 * Build the whole text file.
 *
 * @param {object} course
 * @param {Array<object>} cards
 * @param {{ cardMeta?: object, includeSuspended?: boolean, includeFlagged?: boolean, moduleIds?: Set<string>|null }} [opts]
 *   Suspended and flagged ("bad") cards are excluded unless the include flags are set.
 * @returns {{ content: string, count: number, skipped: { suspended: number, flagged: number } }}
 */
export function buildAnkiText(course, cards, { cardMeta = {}, includeSuspended = false, includeFlagged = false, moduleIds = null } = {}) {
  const skipped = { suspended: 0, flagged: 0 };
  const rows = [];
  for (const card of cards ?? []) {
    if (moduleIds && !moduleIds.has(card.module)) continue;
    const meta = cardMeta?.[card.id] ?? {};
    if (meta.suspended && !includeSuspended) { skipped.suspended++; continue; }
    if (meta.flagged && !includeFlagged) { skipped.flagged++; continue; }
    rows.push(cardToRow({ ...card, flagged: !!meta.flagged }, course).join('\t'));
  }

  const header = [
    '#separator:tab',
    '#html:true',
    '#guid column:1',
    '#notetype column:2',
    '#deck column:3',
    `#tags column:${TAGS_COLUMN}`,
  ].join('\n');

  return { content: `${header}\n${rows.join('\n')}${rows.length ? '\n' : ''}`, count: rows.length, skipped };
}

export function ankiFilename(course) {
  return `${course?.slug || 'grove'}-anki.txt`;
}
