import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, existsSync, readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { exportCards, readApkg, convertV1Cloze, modelId, MODEL_NAMES, deriveGuid } from '../scripts/lib/anki.mjs';
import { readZip, writeZip } from '../scripts/lib/zip.mjs';
import { exportAnki } from '../scripts/export-anki.mjs';
import { lintDeck } from '../scripts/lib/card-lint.mjs';

const ROOT = join(import.meta.dirname, '..');
const scratch = join(ROOT, 'exports');
mkdirSync(scratch, { recursive: true });
const work = mkdtempSync(join(scratch, '.test-export-'));
test.after(() => rmSync(work, { recursive: true, force: true }));

const course = { topic: 'Demo: Course', generated: '2026-04-19', modules: [{ id: 'M01', title: 'Basics' }] };
const cards = [
  { id: 'CARD-001', type: 'definition', module: 'M01', front: 'What is `cargo` <b>?', back: 'Build tool\nand package manager', source_ref: 'S1', tags: ['a b', 'cargo'] },
  { id: 'CARD-002', type: 'cloze', module: 'M01', front: 'Bindings are {{immutable}} by default; use {{mut}} to mutate.', back: 'Explains why.' },
  { id: 'CARD-003', type: 'cloze', module: 'M01', guid: 'stable-guid-1', cloze: '{{c1::Ownership}} moves; {{c3::borrowing}} lends', front: 'x', extra: 'because' },
  { id: 'CARD-004', type: 'reversed', module: 'M01', front: 'Term?', back: 'Definition' },
];
const run = (cs = cards) => exportCards(cs, { slug: 'demo', course, workDir: work });

test('zip round trip', () => {
  const z = readZip(writeZip([{ name: 'a', data: 'hello' }, { name: 'media', data: '{}' }]));
  assert.equal(z.get('a').toString(), 'hello');
});

test('v1 cloze conversion numbers deletions in one note', () => {
  assert.equal(convertV1Cloze('a {{x}} b {{y}}'), 'a {{c1::x}} b {{c2::y}}');
  assert.equal(convertV1Cloze('a {{c1::x}}'), 'a {{c1::x}}');
});

test('apkg is a genuine collection with correct counts and schema', () => {
  const out = run();
  const files = readZip(out.apkg);
  assert.deepEqual([...files.keys()].sort(), ['collection.anki2', 'media']);
  assert.equal(files.get('media').toString(), '{}');
  assert.equal(files.get('collection.anki2').subarray(0, 15).toString(), 'SQLite format 3');
  const pkg = readApkg(out.apkg, work);
  assert.equal(pkg.ver, 11);
  assert.equal(pkg.notes.length, 4);
  assert.equal(pkg.cardCount, 7); // basic 1 + cloze c1,c2 + cloze c1,c3 + reversed 2
  const byGuid = Object.fromEntries(pkg.notes.map((n) => [n.guid, n]));
  const [basic, cloze1, cloze2, rev] = [deriveGuid('CARD-001', 'demo'), deriveGuid('CARD-002', 'demo'), 'stable-guid-1', deriveGuid('CARD-004', 'demo')].map((g) => byGuid[g]);
  assert.equal(basic.model, MODEL_NAMES.basic);
  assert.equal(basic.fields.Front, 'What is <code>cargo</code> &lt;b&gt;?');
  assert.equal(basic.fields.Back, 'Build tool<br>and package manager');
  assert.equal(basic.fields.Source, 'S1');
  assert.ok(basic.tags.includes('a_b') && basic.tags.includes('demo'));
  assert.equal(basic.deck, 'Grove::Demo - Course::M01 Basics');
  assert.equal(cloze1.modelType, 1);
  assert.equal(cloze1.fields.Text, 'Bindings are {{c1::immutable}} by default; use {{c2::mut}} to mutate.');
  assert.equal(cloze1.fields.Extra, 'Explains why.');
  assert.deepEqual(cloze1.ords, [0, 1]);
  assert.deepEqual(cloze2.ords, [0, 2]);
  assert.equal(cloze2.guid, 'stable-guid-1');
  assert.equal(rev.model, MODEL_NAMES.reversed);
  assert.deepEqual(rev.ords, [0, 1]);
  assert.equal(basic.guid, deriveGuid('CARD-001', 'demo'));
  assert.equal(basic.csum > 0, true);
});

test('guids and model ids are stable across exports; bytes deterministic', () => {
  const a = readApkg(run().apkg, work);
  const b = readApkg(run().apkg, work);
  assert.deepEqual(a.notes.map((n) => n.guid), b.notes.map((n) => n.guid));
  assert.deepEqual(a.notes.map((n) => n.id), b.notes.map((n) => n.id));
  assert.deepEqual(Object.keys(a.models), Object.keys(b.models));
  assert.ok(Object.keys(a.models).includes(String(modelId('cloze'))));
  // rewording keeps the guid
  const c = readApkg(run(cards.map((x) => ({ ...x, front: x.front + ' more' }))).apkg, work);
  assert.deepEqual(a.notes.map((n) => n.guid), c.notes.map((n) => n.guid));
  assert.ok(run().apkg.equals(run().apkg));
});

test('plain-text export has Anki headers and consistent columns', () => {
  const lines = run().tsv.trim().split('\n');
  assert.deepEqual(lines.slice(0, 6), ['#separator:tab', '#html:true', '#guid column:1', '#notetype column:2', '#deck column:3', '#tags column:10']);
  const rows = lines.slice(6).map((l) => l.split('\t'));
  assert.equal(rows.length, 4);
  assert.ok(rows.every((r) => r.length === 10));
  assert.equal(rows[1][1], 'Grove Cloze');
  assert.ok(rows[0][9].includes('demo'));
});

test('exportAnki writes files, and refuses on lint errors unless forced', () => {
  const dir = join(work, 'c1');
  mkdirSync(dir);
  const good = join(dir, 'cards.json');
  const bad = join(dir, 'bad.json');
  const w = (p, c) => writeFileSyncJson(p, { slug: 'ok-deck', topic: 'T', cards: c });
  w(good, [{ id: 'A', type: 'basic', module: 'M01', front: 'Which keyword makes a binding mutable?', back: 'mut' }]);
  w(bad, [{ id: 'B', type: 'basic', module: 'M01', front: 'What does the text say?', back: 'x' }]);
  const outRoot = join(work, 'out');
  const r = exportAnki(good, { outRoot });
  assert.ok(r.ok);
  for (const ext of ['apkg', 'txt', 'lint.json']) assert.ok(existsSync(join(outRoot, 'ok-deck', `ok-deck.${ext}`)));
  const refused = exportAnki(bad, { outRoot: join(work, 'out2') });
  assert.equal(refused.ok, false);
  assert.ok(!existsSync(join(work, 'out2')));
  assert.ok(exportAnki(bad, { outRoot: join(work, 'out3'), force: true }).ok);
});

test('real rust-for-programmers deck exports (forced) and reports baseline lint', () => {
  const p = join(ROOT, 'curriculum', 'rust-for-programmers', 'cards.json');
  if (!existsSync(p)) return;
  const deck = JSON.parse(readFileSync(p, 'utf8'));
  const lint = lintDeck(deck.cards);
  const r = exportAnki(p, { force: true, outRoot: join(work, 'real') });
  assert.ok(r.ok);
  const pkg = readApkg(readFileSync(r.apkgPath), work);
  assert.equal(pkg.notes.length, deck.cards.length);
  assert.ok(lint.stats.total === deck.cards.length);
});

import { writeFileSync } from 'node:fs';
function writeFileSyncJson(p, o) { writeFileSync(p, JSON.stringify(o)); }
