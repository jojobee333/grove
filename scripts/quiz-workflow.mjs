// Run from the Grove repository root. HEAD is the baseline until the review passes.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [mode, slug, ...selection] = process.argv.slice(2);
assert(['plan', 'options', 'blind', 'check', 'build'].includes(mode) && /^[a-z0-9][a-z0-9_-]*$/i.test(slug ?? ''),
  'Usage: node scripts/quiz-workflow.mjs plan|options|blind|check|build <course-slug> [M01 CUM1 final ...]');
const course = 'curriculum/' + slug;
const dir = course + '/assessments';
const bundlePath = course + '/bundle.json';
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const baseline = path => JSON.parse(execFileSync('git', ['show', 'HEAD:' + path], { maxBuffer: 32 * 1024 ** 2 }));
const available = readdirSync(dir).filter(f => {
  if (!/^quiz-(?:M[0-9]+|CUM[0-9]+|final)\.json$/i.test(f)) return false;
  const quiz = read(dir + '/' + f);
  return ![quiz.kind, quiz.type].some(value => String(value).toLowerCase() === 'pretest');
}).sort();
const files = selection.length ? selection.map(key => 'quiz-' + key + '.json') : available;
assert(files.length && new Set(files).size === files.length && files.every(f => available.includes(f)),
  'Select existing, distinct quiz suffixes with exact case. Available: ' + available.join(', '));
const mcqs = quiz => quiz.questions.filter(q => q.type === 'mcq');
const packet = {};
const paths = files.map(f => dir + '/' + f);
for (const path of paths) {
  const quiz = read(path);
  const items = mcqs(quiz);
  assert(items.length, path + ' has no MCQs');
  if (mode === 'options') {
    packet[path] = items.map(({ id, options }) => ({ id, options }));
  } else if (mode === 'blind') {
    packet[path] = items.map(({ id, question, options }) => ({ id, question, options }));
  } else if (mode === 'plan') {
    console.log(path, { mcq: items.length, preserved: quiz.questions.length - items.length });
  }
}
if (mode === 'options' || mode === 'blind') console.log(JSON.stringify(packet, null, 2));
if (mode === 'check' || mode === 'build') {
  const check = spawnSync(process.execPath, ['scripts/check-assessments.mjs', ...paths], { stdio: 'inherit' });
  if (check.error) throw check.error;
  if (check.status !== 0) process.exit(check.status ?? 1);
}
if (mode === 'build') rebuild();

function protectedFields(quiz) {
  const editable = new Set(['question','options','correct','explanation','distractor_rationales',
    'difficulty','bloom','cognitive_level','weight']);
  return { ...quiz, questions: quiz.questions.map(q => q.type === 'mcq'
    ? Object.fromEntries(Object.entries(q).filter(([key]) => !editable.has(key))) : q) };
}

function rebuild() {
  const original = read(bundlePath);
  assert.deepEqual(original, baseline(bundlePath), 'Bundle has local changes. Inspect before rebuilding.');
  const otherStems = new Set();
  const normalize = value => value?.trim().toLowerCase().replace(/\s+/g, ' ');
  for (const file of readdirSync(dir)) {
    if (files.includes(file) || !/^(pretest|quiz-.*)\.json$/i.test(file)) continue;
    const quiz = read(dir + '/' + file);
    for (const q of quiz.questions) otherStems.add(normalize(q.question ?? q.prompt));
  }
  for (const path of paths) {
    const before = baseline(path);
    const after = read(path);
    assert.deepEqual(protectedFields(after), protectedFields(before), path + ' changed protected content');
    mcqs(after).forEach((q, i) => {
      const stem = normalize(q.question);
      assert(stem !== normalize(mcqs(before)[i].question), path + ' unchanged prompt: ' + q.id);
      assert(!otherStems.has(stem), path + ' repeats another assessment: ' + q.id);
    });
  }

  // The standard builder also rewrites the course index and resolves vault links.
  // Isolate those effects, then transfer only the selected enriched quizzes.
  const scratch = mkdtempSync(join(tmpdir(), 'grove-quiz-'));
  try {
    cpSync(course, join(scratch, course), { recursive: true, filter: src => resolve(src) !== resolve(bundlePath) });
    execFileSync(process.execPath, [resolve('build-bundle.mjs'), slug], { cwd: scratch, stdio: 'inherit' });
    const rebuilt = read(join(scratch, bundlePath));
    for (const file of files) {
      const key = file.slice(5, -5);
      const quiz = rebuilt.quizzes[key];
      const source = read(dir + '/' + file);
      assert(quiz && original.quizzes[key], 'Missing bundle quiz: ' + key);
      assert.equal(quiz.questions.length, source.questions.length);
      const target = original.quizzes[key];
      assert.equal(target.questions.length, source.questions.length, 'Bundle count drift: ' + key);
      source.questions.forEach((q, i) => {
        const prior = target.questions[i];
        assert.equal(prior.id, q.id, 'Bundle ID drift: ' + key);
        assert.equal(prior.type, q.type, 'Bundle type drift: ' + key);
        if (q.type !== 'mcq') return; // Keep written responses and bundle-only annotations verbatim.
        const enriched = quiz.questions[i];
        assert.deepEqual({ ...q, ...enriched }, enriched);
        target.questions[i] = { ...prior, ...enriched };
      });
    }
    writeFileSync(bundlePath, JSON.stringify(original, null, 2), 'utf8');
    console.log('Updated only', files.join(', '), 'in', bundlePath);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}
