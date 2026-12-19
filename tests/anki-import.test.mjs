import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { exportCards, deriveGuid, MODEL_FIELDS } from '../scripts/lib/anki.mjs';
import { importApkg } from '../scripts/import-anki.mjs';

const scratch = join(import.meta.dirname, '..', 'exports');
mkdirSync(scratch, { recursive: true });
const work = mkdtempSync(join(scratch, '.test-import-'));
test.after(() => rmSync(work, { recursive: true, force: true }));

const out = exportCards([
  { id: 'A', type: 'basic', module: 'M01', front: 'Q one', back: 'A one' },
  { id: 'B', type: 'cloze', module: 'M01', front: 'The {{c1::borrow checker}} enforces rules' },
], { slug: 'imp', course: { topic: 'Imp' }, workDir: work });
const apkg = join(work, 'imp.apkg');
writeFileSync(apkg, out.apkg);

function fakeAnki(handlers) {
  const calls = [];
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      const { action, params } = JSON.parse(body);
      calls.push({ action, params });
      const h = handlers[action];
      let reply;
      if (!h) reply = { result: null, error: `unsupported action: ${action}` };
      else { try { reply = { result: h(params), error: null }; } catch (e) { reply = { result: null, error: e.message }; } }
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify(reply));
    });
  });
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r({ server, calls, url: `http://127.0.0.1:${server.address().port}` })));
}

const quiet = () => {};

test('uses importPackage with absolute apkg path', async () => {
  const f = await fakeAnki({ version: () => 6, createDeck: () => 1, importPackage: () => true });
  try {
    const r = await importApkg(apkg, { url: f.url, log: quiet, launcher: () => assert.fail('must not launch') });
    assert.equal(r.method, 'importPackage');
    assert.deepEqual(f.calls.map((c) => c.action), ['version', 'importPackage']);
    assert.equal(f.calls[1].params.path, apkg);
  } finally { f.server.close(); }
});

test('falls back to upsert when importPackage unsupported', async () => {
  const guidA = deriveGuid('A', 'imp');
  const f = await fakeAnki({
    version: () => 6, createDeck: () => 1,
    modelNames: () => ['Grove Basic'],
    createModel: () => ({}),
    findNotes: (p) => (p.query === `tag:guid-${guidA}` ? [42] : []),
    updateNoteFields: () => null, addNotes: () => [1],
  });
  try {
    const r = await importApkg(apkg, { url: f.url, log: quiet, launcher: () => assert.fail('no launch') });
    assert.equal(r.method, 'upsert');
    assert.equal(r.updated, 1);
    assert.equal(r.added, 1);
    const acts = f.calls.map((c) => c.action);
    assert.ok(!f.calls.some((c) => c.action === 'createDeck' && c.params.deck === 'Grove'));
    assert.deepEqual(f.calls.filter((c) => c.action === 'createDeck').map((c) => c.params.deck), ['Grove::Imp::M01']);
    assert.ok(acts.indexOf('createDeck') < acts.indexOf('addNotes'));
    const model = f.calls.find((c) => c.action === 'createModel').params;
    assert.equal(model.modelName, 'Grove Cloze');
    assert.equal(model.isCloze, true);
    assert.deepEqual(model.inOrderFields, MODEL_FIELDS.cloze);
    const add = f.calls.find((c) => c.action === 'addNotes').params.notes[0];
    assert.equal(add.modelName, 'Grove Cloze');
    assert.equal(add.fields.Text, 'The {{c1::borrow checker}} enforces rules');
    assert.equal(add.deckName, 'Grove::Imp::M01');
    assert.ok(add.tags.includes(`guid-${deriveGuid('B', 'imp')}`));
  } finally { f.server.close(); }
});

test('dry-run against reachable fake performs no writes', async () => {
  const f = await fakeAnki({ version: () => 6 });
  try {
    const r = await importApkg(apkg, { url: f.url, dryRun: true, log: quiet });
    assert.equal(r.dryRun, true);
    assert.deepEqual(f.calls.map((c) => c.action), ['version']);
  } finally { f.server.close(); }
});

test('unreachable AnkiConnect launches Anki via injected launcher', async () => {
  const f = await fakeAnki({});
  const url = f.url;
  await new Promise((r) => f.server.close(r));
  const exe = join(work, 'anki.exe');
  writeFileSync(exe, '');
  const launches = [];
  const r = await importApkg(apkg, { url, ankiPath: exe, log: quiet, launcher: (e, a) => launches.push([e, a]) });
  assert.equal(r.launched, true);
  assert.deepEqual(launches, [[exe, [apkg]]]);
});

test('unreachable + dry-run does not launch; missing exe reported', async () => {
  const url = 'http://127.0.0.1:1';
  const exe = join(work, 'anki.exe');
  const d = await importApkg(apkg, { url, ankiPath: exe, dryRun: true, log: quiet, launcher: () => assert.fail('no launch') });
  assert.equal(d.dryRun, true);
  assert.equal(d.reachable, false);
  const m = await importApkg(apkg, { url, ankiPath: join(work, 'nope.exe'), log: quiet, launcher: () => assert.fail('no launch') });
  assert.equal(m.launched, false);
  assert.equal(m.ankiFound, false);
});
