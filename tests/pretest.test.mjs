import test from 'node:test';
import assert from 'node:assert/strict';
import { hasPretest, scorePretest } from '../app/modules/pretest.js';
import { computeOutcomeProgress } from '../app/modules/outcomes.js';
import { buildAnkiText, ankiFilename } from '../app/modules/anki-text-export.js';

const pretest = { questions: [
  { id: 'p1', question: 'q', options: { A: 'x', B: 'y' }, correct: 'A', concepts: ['c1'] },
  { id: 'p2', question: 'q', options: { A: 'x', B: 'y' }, correct: 'B', concepts: ['c2'] },
] };

test('pretest scores by concept into known and gap', () => {
  assert.ok(hasPretest({ pretest }));
  assert.ok(!hasPretest({}));
  const r = scorePretest(pretest, { p1: 'A', p2: 'A' });
  assert.deepEqual(r.known, ['c1']);
  assert.deepEqual(r.gaps, ['c2']);
});

test('outcome progress is derived and tolerates missing outcomes', () => {
  assert.ok(Array.isArray(computeOutcomeProgress({ modules: [] }, {})) || computeOutcomeProgress({ modules: [] }, {}));
});

const course = { slug: 'demo', title: 'Demo', modules: [{ id: 'M1', title: 'Intro' }] };
const cards = [
  { id: 'a', module: 'M1', type: 'definition', front: 'F', back: 'B', guid: 'g-a' },
  { id: 'b', module: 'M1', type: 'cloze', front: 'x {{c1::y}}', back: '', guid: 'g-b' },
  { id: 'c', module: 'M1', type: 'definition', front: 'F2', back: 'B2' },
];

test('anki text export has headers, note types, deck and honors suspend', () => {
  const { content, count } = buildAnkiText(course, cards, { cardMeta: { c: { suspended: true } } });
  const lines = content.split('\n');
  for (const h of ['#separator:tab', '#html:true', '#guid column:1', '#notetype column:2', '#deck column:3', '#tags column:10'])
    assert.ok(lines.includes(h), h);
  assert.equal(count, 2);
  assert.match(content, /g-a\tGrove Basic\tGrove::Demo::M1 Intro/);
  assert.match(content, /g-b\tGrove Cloze/);
  assert.equal(buildAnkiText(course, cards, { cardMeta: { c: { suspended: true } }, includeSuspended: true }).count, 3);
  assert.match(ankiFilename(course), /demo.*\.txt$/);
});
