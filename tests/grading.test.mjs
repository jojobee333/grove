import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeToQuality, effectiveQuality, gradeCard, isLeech } from '../app/modules/grading.js';
import { interleaveCards } from '../app/modules/interleave.js';
import { compareRecall } from '../app/modules/retrieval.js';
import { setSuspended, flagCard, listFlagged, isSuspended, todayKey } from '../app/modules/card-state.js';

test('grades map to SM-2 quality and legacy numbers pass through', () => {
  assert.equal(gradeToQuality('again'), 1);
  assert.equal(gradeToQuality('good'), 4);
  assert.equal(gradeToQuality(5), 5);
});

test('hint caps a passing grade at 3 but keeps failures', () => {
  assert.equal(effectiveQuality('easy', true), 3);
  assert.equal(effectiveQuality('again', true), 1);
  assert.equal(effectiveQuality('good', false), 4);
});

test('Hard on first/second review is shorter than Good, and next_review is local', () => {
  for (const reviews of [0, 1]) {
    const base = { ease: 2.5, interval: reviews ? 1 : 0, reviews, lapses: 0 };
    const hard = gradeCard(base, 'hard').sr.interval;
    const good = gradeCard(base, 'good').sr.interval;
    const easy = gradeCard(base, 'easy').sr.interval;
    assert.ok(hard < good && good <= easy, `reviews=${reviews}: ${hard}/${good}/${easy}`);
  }
  const sr = gradeCard({ ease: 2.5, interval: 0, reviews: 0, lapses: 0 }, 'good').sr;
  const d = new Date();
  d.setDate(d.getDate() + sr.interval);
  assert.equal(sr.next_review, todayKey(d));
});

test('gradeCard counts lapses and isLeech trips at 4', () => {
  let sr = { ease: 2.5, interval: 10, reviews: 5, lapses: 3 };
  sr = gradeCard(sr, 1).sr;
  assert.equal(sr.lapses, 4);
  assert.ok(isLeech(sr));
  assert.ok(!isLeech({ lapses: 3 }));
});

test('interleaveCards mixes modules and keeps all cards', () => {
  const cards = ['a', 'a', 'a', 'b', 'b', 'b'].map((m, i) => ({ id: `${m}${i}`, module: m }));
  const out = interleaveCards(cards, { seed: 3 });
  assert.equal(out.length, 6);
  assert.equal(new Set(out.map(c => c.id)).size, 6);
  assert.notEqual(out[0].module, out[1].module);
});

test('compareRecall reports matched and missed terms', () => {
  const r = compareRecall('a stack stores values', 'The stack stores values in LIFO order');
  assert.ok(r.coverage > 0 && r.coverage < 1);
  assert.ok(r.matched.length > 0 && r.missed.length > 0);
});

test('card meta suspend and flag round-trip', () => {
  let meta = setSuspended({}, 'c1', true);
  meta = flagCard(meta, 'c2', 'ambiguous');
  assert.ok(isSuspended(meta, 'c1'));
  assert.equal(listFlagged(meta).length, 1);
});
