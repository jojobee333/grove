import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { makeCourse, SLUG } from './fixtures/make-v31-course.mjs';

const ROOT = resolve('tests/fixtures/.gen-validate');
const SCRIPT = resolve('scripts/validate-curriculum.mjs');
after(() => rmSync(ROOT, { recursive: true, force: true }));

function validate(mutate, extra = []) {
  makeCourse(ROOT, mutate);
  const r = spawnSync(process.execPath, [SCRIPT, SLUG, ...extra], { cwd: ROOT, encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}

test('atoms: missing file is an error unless --no-atoms; --atoms and Strata project resolve', () => {
  const noAtoms = (f) => { delete f['atoms.json']; return f; };
  const missing = validate(noAtoms);
  assert.equal(missing.code, 1);
  assert.match(missing.out, /atoms file not found/);
  assert.equal(validate(noAtoms, ['--no-atoms']).code, 0);

  const atoms = { atoms: [{ id: 'A001' }, { id: 'A002' }] };
  const strataDir = join(ROOT, 'research', SLUG, '03-synthesis');
  const viaStrata = validate(noAtoms);
  mkdirSync(strataDir, { recursive: true });
  writeFileSync(join(strataDir, 'atoms.json'), JSON.stringify(atoms));
  const r2 = spawnSync(process.execPath, [SCRIPT, SLUG], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(viaStrata.code, 1);
  assert.equal(r2.status, 0, r2.stdout + r2.stderr);

  const custom = join(ROOT, 'custom-atoms.json');
  rmSync(join(ROOT, 'research'), { recursive: true, force: true });
  writeFileSync(custom, JSON.stringify(atoms));
  const r3 = spawnSync(process.execPath, [SCRIPT, SLUG, `--atoms=${custom}`], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(r3.status, 0, r3.stdout + r3.stderr);
});

test('valid v3.1 course passes', () => {
  const r = validate();
  assert.equal(r.code, 0, r.out);
});

test('outcome with no assessment coverage is an error in a v3.1 course', () => {
  const r = validate(f => {
    f['course.json'].outcomes.push({ id: 'O2', text: 'Evaluate designs', bloom: 'evaluate', modules: ['M02'], lessons: ['L02'] });
    f['course.json'].modules[1].lessons[0].outcome_ids = ['O1'];
    delete f['assessments/pretest.json'].questions[1].lesson_ref;
    return f;
  });
  assert.equal(r.code, 1);
  assert.match(r.out, /outcome O2: no assessment item covers it/);
});

test('lesson prerequisite cycle is an error', () => {
  const r = validate(f => {
    f['course.json'].modules[0].lessons[0].prerequisites = ['L02'];
    return f;
  });
  assert.equal(r.code, 1);
  assert.match(r.out, /prerequisite cycle/);
});

test('missing pretest and uncited atoms fail a v3.1 course', () => {
  const r = validate(f => { f['assessments/pretest.json'] = null; f['course.json'].modules[0].lessons[0].atoms = []; return f; });
  assert.equal(r.code, 1);
  assert.match(r.out, /pretest missing/);
});

test('pretest concept coverage per module is enforced', () => {
  const r = validate(f => { f['assessments/pretest.json'].questions[1].concepts = ['ownership']; return f; });
  assert.equal(r.code, 1);
  assert.match(r.out, /pretest covers no concept taught in M02/);
});

test('legacy course (no outcomes/schema_version) downgrades new checks to warnings', () => {
  const r = validate(f => {
    delete f['course.json'].schema_version; delete f['course.json'].outcomes; delete f['course.json'].pretest;
    f['assessments/pretest.json'] = null;
    for (const m of f['course.json'].modules) { delete m.overview; delete m.entry_check; delete m.outcome_ids; }
    return f;
  });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /legacy course/);
  assert.match(r.out, /no course outcomes defined/);
});
