import test from 'node:test';
import assert from 'node:assert/strict';
import { lintCard, lintDeck } from '../scripts/lib/card-lint.mjs';

const ok = { id: 'C1', type: 'basic', front: 'Which keyword makes a Rust binding mutable?', back: '`mut`', extra: 'x' };
const rules = (c, ctx) => lintCard(c, ctx).errors.map((e) => e.rule);

test('clean card passes', () => {
  const r = lintCard(ok);
  assert.deepEqual(r.errors, []);
});

test('empty front/back', () => {
  assert.ok(rules({ ...ok, front: '' }).includes('empty-front'));
  assert.ok(rules({ ...ok, back: ' ' }).includes('empty-back'));
});

test('source-context references', () => {
  for (const f of ['What does the text say about borrowing?', 'According to the author, what is a trait?',   'Which rule is described as above?']) {
    assert.ok(rules({ ...ok, front: f }).includes('source-reference'), f);
  }
});

  test('context refs are narrow and also checked on cloze stems', () => {
    assert.ok(!rules({ ...ok, front: 'Which operator gives the value above a threshold?' }).includes('source-reference'));
    assert.ok(!rules({ ...ok, front: 'According to Amdahl, what limits speedup?' }).includes('source-reference'));
    assert.ok(rules({ id: 'z', type: 'cloze', front: 'As above, {{c1::mut}} makes a binding mutable' }).includes('source-reference'));
  });

  test('cloze numbers above 9 are errors', () => {
    assert.ok(rules({ id: 'z', type: 'cloze', front: 'The {{c10::borrow checker}} enforces rules' }).includes('cloze-number-too-high'));
    assert.ok(!rules({ id: 'z', type: 'cloze', front: 'The {{c9::borrow checker}} enforces rules' }).includes('cloze-number-too-high'));
  });

  test('answer leak uses token boundaries', () => {
    assert.ok(!rules({ ...ok, front: 'Which keyword makes an immutable binding mutable?', back: 'mut' }).includes('answer-leak'));
    assert.ok(!rules({ ...ok, front: 'Which structure is shown in a stacked chart?', back: 'stack' }).includes('answer-leak'));
  });

test('length caps', () => {
  assert.ok(rules({ ...ok, front: 'x'.repeat(221) }).includes('front-too-long'));
  assert.ok(rules({ ...ok, back: Array(61).fill('w').join(' ') }).includes('back-too-long'));
  const w = lintCard({ ...ok, back: Array(30).fill('w').join(' ') });
  assert.ok(w.warnings.some((x) => x.rule === 'back-long'));
  assert.equal(w.errors.length, 0);
});

test('multiple questions and yes/no', () => {
  assert.ok(rules({ ...ok, front: 'What is a trait? Why use one?' }).includes('multiple-questions'));
  assert.ok(rules({ ...ok, front: 'Is Rust memory safe?', back: 'Yes, by default.' }).includes('yes-no'));
  assert.ok(!rules({ ...ok, front: 'Is Rust faster or slower than Go?', back: 'Yes' }).includes('yes-no'));
});

test('ambiguous pronoun front', () => {
  assert.ok(rules({ ...ok, front: 'What does it do?' }).includes('ambiguous-pronoun'));
});

test('cloze rules', () => {
  const c = { id: 'C', type: 'cloze', back: 'why' };
  assert.ok(rules({ ...c, front: 'Rust has no deletion' }).includes('cloze-no-deletion'));
  assert.ok(rules({ ...c, front: '{{c1::a}} {{c2::b}} {{c3::cd}} {{c1::ef}}' }).includes('cloze-too-many'));
  assert.ok(rules({ ...c, front: 'Value is {{c1::the}} thing' }).includes('cloze-trivial'));
  assert.deepEqual(rules({ ...c, front: 'Bindings are {{c1::immutable}} by default' }), []);
  const v1 = lintCard({ ...c, front: 'Bindings are {{immutable}} by default' });
  assert.equal(v1.errors.length, 0);
  assert.ok(v1.warnings.some((w) => w.rule === 'cloze-v1-syntax'));
});

test('answer leak (not for cloze)', () => {
  assert.ok(rules({ ...ok, front: 'Which keyword, such as mutable, makes a binding mutable?', back: 'mutable' }).includes('answer-leak'));
  assert.ok(!rules({ id: 'c', type: 'cloze', front: '{{c1::immutable}} is immutable', back: 'immutable' }).includes('answer-leak'));
});

test('duplicate front and guid via lintDeck', () => {
  const d = lintDeck([
    { ...ok, id: 'A', guid: 'g1' },
    { ...ok, id: 'B', guid: 'g1', front: ok.front.toUpperCase() },
  ]);
  const r = d.perCard.B.errors.map((e) => e.rule);
  assert.ok(r.includes('duplicate-front') && r.includes('duplicate-guid'));
  assert.equal(d.stats.failing, 1);
  assert.equal(d.stats.byRule['duplicate-guid'].errors, 1);
});

test('warnings: no domain noun, list answers, missing extra, cloze fits', () => {
  const w = (c) => lintCard({ ...ok, ...c }).warnings.map((x) => x.rule);
  assert.ok(w({ front: 'What is it?' }).includes('no-domain-noun'));
  assert.ok(w({ back: '- a\n- b\n- c\n- d\n- e\n- f' }).includes('long-list'));
  assert.ok(w({ type: 'application', extra: '' }).includes('missing-extra'));
  assert.ok(w({ type: 'basic', front: 'What is a crate in Rust?', back: 'A compilation unit.' }).includes('cloze-fits'));
});
