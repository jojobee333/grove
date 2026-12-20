// Run on new or rewritten Grove MCQ files before bundling.
import { readFileSync } from 'node:fs';

const files = process.argv.slice(2);
if (!files.length) throw Error('Pass pretest.json or quiz files');
const letters = [...'ABCD'];
const normalize = s => typeof s === 'string' ? s.trim().replace(/\s+/g, ' ').toLowerCase() : '';
const stems = new Set();
for (const file of files) {
  const { questions } = JSON.parse(readFileSync(file, 'utf8'));
  const errors = [];
  const ids = new Set();
  const keys = [];
  let longest = 0, shortest = 0, applied = 0;
  for (const q of questions ?? []) {
    const fail = msg => errors.push(q.id + ': ' + msg);
    if (!q.id || ids.has(q.id)) fail('missing or duplicate ID');
    ids.add(q.id);
    const stem = normalize(q.question);
    if (!stem || stems.has(stem)) fail('missing or repeated prompt');
    stems.add(stem);
    // Mixed quizzes retain self-assessed prompts. Only MCQs contribute to these metrics.
    if (['short_answer', 'essay'].includes(q.type)) continue;
    const values = letters.map(k => normalize(q.options?.[k]));
    if (q.type !== 'mcq' || Object.keys(q.options ?? {}).join('') !== 'ABCD' ||
        !letters.includes(q.correct) || values.includes('') || new Set(values).size !== 4) {
      fail('expected distinct A-D options in display order and a valid key');
      continue;
    }
    keys.push(q.correct);
    const wrong = letters.filter(k => k !== q.correct);
    const reasons = wrong.map(k => normalize(q.distractor_rationales?.[k]));
    if (!normalize(q.explanation) || reasons.includes('') || new Set(reasons).size !== 3 ||
        Object.keys(q.distractor_rationales ?? {}).length !== 3) fail('explain the key and each distractor separately');
    if (q.difficulty === 'application' && ['apply','analyze','evaluate'].includes(q.bloom)) applied++;
    const lengths = values.map(v => v.length);
    const chosen = lengths[letters.indexOf(q.correct)];
    const others = wrong.map(k => lengths[letters.indexOf(k)]);
    if (chosen > Math.max(...others)) longest++;
    if (chosen < Math.min(...others)) shortest++;
  }
  const n = keys.length;
  if (!n) errors.push('no valid MCQs');
  if (applied < Math.ceil(n / 2)) errors.push('fewer than half require application');
  if (n >= 6) {
    if (Math.max(longest, shortest) > n * 0.45) errors.push('option length predicts the key');
    if (letters.some(k => keys.filter(x => x === k).length > n / 2)) errors.push('one key dominates');
    // A six-item ABCDAB rotation gives away two answers before a full second cycle.
    if (n < 8 && new Set(keys.slice(0, 4)).size === 4 &&
        keys.every((k, i) => k === keys[i % 4])) errors.push('repeating four-position rotation');
    for (let period = 1; period <= 4 && period * 2 <= n; period++) {
      if (keys.every((k,i) => k === keys[i % period])) errors.push('repeating answer cycle of length ' + period);
    }
  }
  console.log(file, { n, longest, shortest, applied });
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
}
