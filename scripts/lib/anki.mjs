import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { writeZip, readZip } from './zip.mjs';
import { clozeDeletions } from './card-lint.mjs';

const sha1 = (s) => createHash('sha1').update(s).digest('hex');
const BASE = 1_600_000_000_000;
const stableId = (name) => BASE + (parseInt(sha1(name).slice(0, 8), 16) % 1_000_000_000);

export const MODEL_NAMES = {
  basic: 'Grove Basic',
  reversed: 'Grove Basic (and reversed)',
  cloze: 'Grove Cloze',
};
const BASIC_FIELDS = ['Front', 'Back', 'Extra', 'Example', 'Source', 'Concept'];
const CLOZE_FIELDS = ['Text', 'Extra', 'Example', 'Source', 'Concept'];
export const MODEL_FIELDS = { basic: BASIC_FIELDS, reversed: BASIC_FIELDS, cloze: CLOZE_FIELDS };
export const modelId = (kind) => stableId(`grove-model:${MODEL_NAMES[kind]}`);
export const deckId = (name) => stableId(`grove-deck:${name}`);

export const CSS = `.card { font-family: "Segoe UI", system-ui, -apple-system, Arial, sans-serif; font-size: 20px; line-height: 1.5;
  text-align: left; color: #1f2933; background: #fbfaf7; max-width: 42em; margin: 0 auto; padding: 12px; }
.nightMode .card, .night_mode .card { color: #e4e7eb; background: #1b1f23; }
.front, .text { font-size: 1.1em; }
.back { font-weight: 600; }
hr#answer { border: 0; border-top: 1px solid #c8c3b8; margin: 14px 0; }
.nightMode hr#answer, .night_mode hr#answer { border-top-color: #444c56; }
.extra, .example, .source { font-size: 0.82em; margin-top: 12px; padding: 8px 12px; border-left: 3px solid #5b8a72; border-radius: 3px; background: rgba(91,138,114,.10); }
.example { border-left-color: #b7791f; background: rgba(183,121,31,.10); }
.source { border-left-color: #8892a0; background: transparent; opacity: .75; font-size: .72em; }
.label { font-weight: 700; text-transform: uppercase; font-size: .75em; letter-spacing: .05em; opacity: .7; display: block; }
code { font-family: Consolas, "Cascadia Mono", monospace; background: rgba(120,120,120,.18); padding: 1px 5px; border-radius: 4px; font-size: .9em; }
.cloze { font-weight: 700; color: #2b6cb0; }
.nightMode .cloze, .night_mode .cloze { color: #63b3ed; }
`;

const ANSWER_EXTRAS =
  '{{#Extra}}<div class="extra"><span class="label">Why</span>{{Extra}}</div>{{/Extra}}' +
  '{{#Example}}<div class="example"><span class="label">Example</span>{{Example}}</div>{{/Example}}' +
  '{{#Source}}<div class="source">Source: {{Source}}</div>{{/Source}}';

export function templates(kind) {
  if (kind === 'cloze') {
    return [{ name: 'Cloze', qfmt: '<div class="text">{{cloze:Text}}</div>', afmt: `<div class="text">{{cloze:Text}}</div>${ANSWER_EXTRAS}` }];
  }
  const fwd = {
    name: 'Card 1',
    qfmt: '<div class="front">{{Front}}</div>',
    afmt: `{{FrontSide}}<hr id=answer><div class="back">{{Back}}</div>${ANSWER_EXTRAS}`,
  };
  if (kind === 'basic') return [fwd];
  return [fwd, {
    name: 'Card 2',
    qfmt: '<div class="front">{{Back}}</div>',
    afmt: `{{FrontSide}}<hr id=answer><div class="back">{{Front}}</div>${ANSWER_EXTRAS}`,
  }];
}

function buildModel(kind, mod, defaultDeck) {
  const fields = MODEL_FIELDS[kind];
  const tmpls = templates(kind).map((t, ord) => ({
    ...t, ord, bqfmt: '', bafmt: '', did: null, bfont: '', bsize: 0,
  }));
  const id = modelId(kind);
  return {
    id, name: MODEL_NAMES[kind], type: kind === 'cloze' ? 1 : 0, mod, usn: -1, sortf: 0, did: defaultDeck,
    tmpls,
    flds: fields.map((name, ord) => ({ name, ord, sticky: false, rtl: false, font: 'Arial', size: 20, media: [] })),
    css: CSS, latexPre: '\\documentclass[12pt]{article}\n\\special{papersize=3in,5in}\n\\usepackage[utf8]{inputenc}\n\\usepackage{amssymb,amsmath}\n\\pagestyle{empty}\n\\setlength{\\parindent}{0in}\n\\begin{document}\n',
    latexPost: '\\end{document}', latexsvg: false,
    req: kind === 'reversed' ? [[0, 'any', [0]], [1, 'any', [1]]] : [[0, 'any', [0]]],
    tags: [], vers: [],
  };
}

const DCONF = {
  id: 1, name: 'Default', replayq: true, timer: 0, maxTaken: 60, usn: 0, mod: 0, autoplay: true,
  new: { bury: true, delays: [1, 10], initialFactor: 2500, ints: [1, 4, 7], order: 1, perDay: 20, separate: true },
  rev: { bury: true, ease4: 1.3, ivlFct: 1, maxIvl: 36500, perDay: 200, hardFactor: 1.2, fuzz: 0.05 },
  lapse: { delays: [10], leechAction: 1, leechFails: 8, minInt: 1, mult: 0 },
};

const deckObj = (id, name, mod) => ({
  id, name, mod, usn: -1, collapsed: false, browserCollapsed: false, desc: '', dyn: 0, conf: 1,
  extendNew: 10, extendRev: 50, lrnToday: [0, 0], newToday: [0, 0], revToday: [0, 0], timeToday: [0, 0],
});

const SCHEMA = `
CREATE TABLE col (id integer primary key, crt integer not null, mod integer not null, scm integer not null, ver integer not null, dty integer not null, usn integer not null, ls integer not null, conf text not null, models text not null, decks text not null, dconf text not null, tags text not null);
CREATE TABLE notes (id integer primary key, guid text not null, mid integer not null, mod integer not null, usn integer not null, tags text not null, flds text not null, sfld integer not null, csum integer not null, flags integer not null, data text not null);
CREATE TABLE cards (id integer primary key, nid integer not null, did integer not null, ord integer not null, mod integer not null, usn integer not null, type integer not null, queue integer not null, due integer not null, ivl integer not null, factor integer not null, reps integer not null, lapses integer not null, left integer not null, odue integer not null, odid integer not null, flags integer not null, data text not null);
CREATE TABLE revlog (id integer primary key, cid integer not null, usn integer not null, ease integer not null, ivl integer not null, lastIvl integer not null, factor integer not null, time integer not null, type integer not null);
CREATE TABLE graves (usn integer not null, oid integer not null, type integer not null);
CREATE INDEX ix_notes_usn on notes (usn);
CREATE INDEX ix_cards_usn on cards (usn);
CREATE INDEX ix_revlog_usn on revlog (usn);
CREATE INDEX ix_cards_nid on cards (nid);
CREATE INDEX ix_cards_sched on cards (did, queue, due);
CREATE INDEX ix_revlog_cid on revlog (cid);
CREATE INDEX ix_notes_csum on notes (csum);
`;

export const escapeHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function formatField(s) {
  return escapeHtml(String(s ?? '').trim())
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
    .replace(/\r?\n/g, '<br>');
}

const stripHtml = (s) => s.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
const csumOf = (first) => parseInt(sha1(stripHtml(first)).slice(0, 8), 16);

const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
export function deriveGuid(id, slug) {
  const h = createHash('sha1').update(`${slug}|${id}`).digest();
  let n = 0n;
  for (let i = 0; i < 8; i++) n = (n << 8n) | BigInt(h[i]);
  let out = '';
  for (let i = 0; i < 10; i++) { out += B62[Number(n % 62n)]; n /= 62n; }
  return out;
}

// Converts v1 {{term}} markers into {{c1::term}}, {{c2::term}}, ... in one note.
export function convertV1Cloze(text) {
  if (/\{\{c\d+::/.test(text)) return text;
  let i = 0;
  return text.replace(/\{\{(?!c\d+::)([^{}]+?)\}\}/g, (_, t) => `{{c${++i}::${t}}}`);
}

const sanitizeTag = (t) => String(t ?? '').trim().replace(/\s+/g, '_').replace(/[^\p{L}\p{N}_\-:.]/gu, '').replace(/^:+|:+$/g, '');
const sanitizeDeckPart = (s) => String(s ?? '').replace(/:+/g, ' -').replace(/\s+/g, ' ').trim();

export function normalizeCards(cards, { slug, course } = {}) {
  const title = sanitizeDeckPart(course?.title ?? course?.topic ?? slug ?? 'Course') || 'Course';
  const modTitles = new Map((course?.modules ?? []).map((m) => [m.id, m.title]));
  return cards.map((c, i) => {
    const type = c.type ?? 'basic';
    const kind = type === 'cloze' ? 'cloze' : type === 'reversed' ? 'reversed' : 'basic';
    const mod = c.module || 'M00';
    const modTitle = modTitles.get(mod);
    const deck = `Grove::${title}::${sanitizeDeckPart(modTitle ? `${mod} ${modTitle}` : mod)}`;
    const guid = c.guid || deriveGuid(c.id ?? `card-${i + 1}`, slug ?? 'grove');
    const extra = [c.extra, c.mnemonic ? `Mnemonic: ${c.mnemonic}` : ''].filter(Boolean).join('\n');
    const source = [c.source_ref, c.claim].filter(Boolean).join(' / ');
    let fields;
    if (kind === 'cloze') {
      const text = convertV1Cloze(String(c.cloze || c.front || ''));
      // v1 cloze cards keep the explanation in "back"; show it below the answer
      const ex = c.extra || c.back || '';
      fields = [formatField(text), formatField([ex, c.mnemonic ? `Mnemonic: ${c.mnemonic}` : ''].filter(Boolean).join('\n')),
        formatField(c.example), formatField(source), formatField(c.concept)];
    } else {
      fields = [formatField(c.front), formatField(c.back), formatField(extra), formatField(c.example), formatField(source), formatField(c.concept)];
    }
    let ords = [0];
    if (kind === 'reversed') ords = [0, 1];
    if (kind === 'cloze') {
      const nums = [...new Set(clozeDeletions(fields[0]).map((d) => d.n))].sort((a, b) => a - b);
      ords = (nums.length ? nums : [1]).map((n) => n - 1);
    }
    const tags = [...new Set([...(c.tags ?? []), slug, type ? `type-${type}` : '', c.module ? `module-${c.module}` : ''].map(sanitizeTag).filter(Boolean))];
    return { cardId: c.id ?? `card-${i + 1}`, guid, kind, deck, fields, tags, ords };
  });
}

function writeCollection(dbPath, notes, mod) {
  const db = new DatabaseSync(dbPath);
  try {
    db.exec('PRAGMA journal_mode = DELETE');
    db.exec(SCHEMA);
    const kinds = [...new Set(notes.map((n) => n.kind))];
    const models = {};
    for (const k of kinds) { const m = buildModel(k, mod, 1); models[m.id] = m; }
    const decks = { 1: deckObj(1, 'Default', mod) };
    for (const n of notes) {
      const parts = n.deck.split('::');
      for (let i = 1; i <= parts.length; i++) {
        const name = parts.slice(0, i).join('::');
        const id = deckId(name);
        decks[id] ||= deckObj(id, name, mod);
      }
    }
    const conf = { activeDecks: [1], curDeck: 1, newSpread: 0, collapseTime: 1200, timeLim: 0, estTimes: true, dueCounts: true, curModel: String(modelId(kinds[0] ?? 'basic')), nextPos: 1, sortType: 'noteFld', sortBackwards: false, addToCur: true };
    db.prepare('INSERT INTO col VALUES (1,?,?,?,11,0,0,0,?,?,?,?,?)').run(
      mod, mod * 1000, mod * 1000, JSON.stringify(conf), JSON.stringify(models), JSON.stringify(decks), JSON.stringify({ 1: DCONF }), '{}');
    const insNote = db.prepare('INSERT INTO notes VALUES (?,?,?,?,-1,?,?,?,?,0,\'\')');
    const insCard = db.prepare('INSERT INTO cards VALUES (?,?,?,?,?,-1,0,0,?,0,0,0,0,0,0,0,0,\'\')');
    const usedIds = new Set();
    let pos = 1;
    db.exec('BEGIN');
    for (const n of notes) {
      let nid = stableId(`grove-note:${n.guid}`);
      while (usedIds.has(nid)) nid++;
      usedIds.add(nid);
      n.noteId = nid;
      const flds = n.fields.join('\x1f');
      insNote.run(nid, n.guid, modelId(n.kind), mod, ` ${n.tags.join(' ')} `, flds, stripHtml(n.fields[0]), csumOf(n.fields[0]));
      for (const ord of n.ords) insCard.run(nid * 100 + ord, nid, deckId(n.deck), ord, mod, pos++);
    }
    db.exec('COMMIT');
  } finally {
    db.close();
  }
}

function withTempDb(workDir, fn) {
  mkdirSync(workDir, { recursive: true });
  const p = join(workDir, `.collection-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.anki2`);
  try { return fn(p); } finally { rmSync(p, { force: true }); }
}

export function buildApkg(notes, { workDir, mod = 1_700_000_000 } = {}) {
  return withTempDb(workDir, (p) => {
    writeCollection(p, notes, mod);
    return writeZip([{ name: 'collection.anki2', data: readFileSync(p) }, { name: 'media', data: '{}' }]);
  });
}

const tsvField = (s) => (/[\t\n"]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

export function buildTsv(notes) {
  const width = Math.max(...notes.map((n) => n.fields.length), 1);
  const head = ['#separator:tab', '#html:true', '#guid column:1', '#notetype column:2', '#deck column:3', `#tags column:${4 + width}`];
  const rows = notes.map((n) => {
    const f = [...n.fields, ...Array(width - n.fields.length).fill('')].map((x) => x.replace(/\t/g, ' '));
    return [n.guid, MODEL_NAMES[n.kind], n.deck, ...f, n.tags.join(' ')].map(tsvField).join('\t');
  });
  return `${head.join('\n')}\n${rows.join('\n')}\n`;
}

export function exportCards(cards, { slug, course, workDir, generated } = {}) {
  const notes = normalizeCards(cards, { slug, course });
  const t = Date.parse(generated ?? course?.generated ?? '');
  const mod = Number.isFinite(t) ? Math.floor(t / 1000) : 1_700_000_000;
  const apkg = buildApkg(notes, { workDir, mod });
  return { notes, apkg, tsv: buildTsv(notes), cardCount: notes.reduce((a, n) => a + n.ords.length, 0) };
}

// Reads notes back out of an .apkg (used by the AnkiConnect fallback and by tests).
export function readApkg(buf, workDir) {
  const files = readZip(buf);
  const col = files.get('collection.anki2');
  if (!col) throw new Error('apkg has no collection.anki2');
  return withTempDb(workDir, (p) => {
    // node:sqlite needs a real file
    writeFileSync(p, col);
    const db = new DatabaseSync(p, { readOnly: true });
    try {
      const c = db.prepare('SELECT models, decks, ver FROM col').get();
      const models = JSON.parse(c.models);
      const decks = JSON.parse(c.decks);
      const cards = db.prepare('SELECT nid, did, ord FROM cards ORDER BY id').all();
      const notes = db.prepare('SELECT id, guid, mid, tags, flds, sfld, csum FROM notes ORDER BY id').all().map((n) => {
        const m = models[n.mid];
        const vals = n.flds.split('\x1f');
        const nc = cards.filter((k) => k.nid === n.id);
        return {
          id: n.id, guid: n.guid, mid: n.mid, model: m.name, modelType: m.type, csum: n.csum, sfld: n.sfld,
          fieldNames: m.flds.map((f) => f.name),
          fields: Object.fromEntries(m.flds.map((f, i) => [f.name, vals[i] ?? ''])),
          tags: n.tags.trim().split(/\s+/).filter(Boolean),
          ords: nc.map((k) => k.ord), deck: decks[nc[0]?.did]?.name,
        };
      });
      return { ver: c.ver, models, decks, notes, cardCount: cards.length, media: files.get('media')?.toString('utf8') };
    } finally {
      db.close();
    }
  });
}
