import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

test('regenerate only the selected MCQs in a mixed course', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'grove-test-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const write = (file, data) => writeFileSync(join(cwd, file), JSON.stringify(data));
  const read = file => JSON.parse(readFileSync(join(cwd, file)));
  const run = (mode, ...keys) => spawnSync(process.execPath,
    ['scripts/quiz-workflow.mjs', mode, 'demo', ...keys], { cwd, encoding: 'utf8' });
  const git = (...args) => execFileSync('git', args, { cwd });
  for (const path of ['scripts/quiz-workflow.mjs','scripts/check-assessments.mjs','build-bundle.mjs'])
    cpSync(path, join(cwd, path));
  const dir = 'curriculum/demo/';
  const file = dir + 'assessments/quiz-M01.json';
  mkdirSync(join(cwd, dir, 'assessments'), { recursive: true });
  write(dir + 'course.json', { slug:'demo', title:'Demo', modules:[{ id:'M01', title:'Demo', lessons:[{id:'L01'}] }] });
  const quiz = { module:'M01', questions:[
    ...[...'DABCCA'].map((correct,i) => ({
      id:'Q' + i, question:'Original ' + i, type:'mcq', lesson_ref:'L01',
      difficulty:'application', bloom:'apply', options:{ A:'one', B:'two', C:'six', D:'ten' },
      correct, explanation:'Hidden', distractor_rationales:Object.fromEntries(
        [...'ABCD'].filter(k => k !== correct).map(k => [k, 'Reason ' + k]))
    })),
    { id:'S1', lesson_ref:'L01', type:'short_answer', question:'Explain it', answer_key:{note:'Keep'} },
    { id:'E1', type:'essay', question:'Discuss it' }
  ] };
  write(file, quiz);
  const bundle = { slug:'demo', quizzes:{ M01:quiz, CUM1:{ title:'Unchanged' } }, pretest:{ title:'Keep' } };
  bundle.quizzes.M01 = structuredClone(quiz);
  bundle.quizzes.M01.notes = 'Bundle metadata';
  bundle.quizzes.M01.questions[6].weight = 0.75;
  write(dir + 'assessments/quiz-PRE.json', { kind:'pretest', questions:[] });
  write(dir + 'assessments/quiz-M99.json', { kind:'pretest', questions:[] });
  write(dir + 'assessments/quiz-extra.json', { questions:[] });
  const dest = dir + 'bundle.json';
  write(dest, bundle);
  write('curriculum/index.json', ['keep']);
  git('init','-q');
  git('add','.');
  git('-c','user.name=Test','-c','user.email=test@example.org','commit','-qm','fixture');
  assert.equal(run('plan').status, 0);
  for (const id of ['../M01', 'PRE', 'M99', 'extra']) assert.notEqual(run('plan',id).status, 0);
  const options = JSON.parse(run('options').stdout)[file];
  for (const q of options) assert.deepEqual(Object.keys(q), ['id','options']);
  const blind = JSON.parse(run('blind').stdout)[file];
  assert.equal(blind.length, 6);
  for (const q of blind) assert.deepEqual(Object.keys(q), ['id','question','options']);
  const draft = structuredClone(quiz);
  for (const q of draft.questions.slice(0,6)) q.question = 'Revised ' + q.id;
  const cyclic = structuredClone(draft);
  cyclic.questions = [0,1,2,0,1,2].map((idx,i) => ({...draft.questions[idx], id:'X'+i, question:'Pattern '+i}));
  write(file,cyclic);
  assert.match(run('check').stderr,/repeating answer cycle/);
  cyclic.questions = [1,2,3,0,1,2].map((idx,i) => ({...draft.questions[idx], id:'X'+i, question:'Pattern '+i}));
  write(file,cyclic);
  assert.match(run('check').stderr,/four-position rotation/);
  const changed = structuredClone(draft);
  changed.questions[6].answer_key.note = 'Changed';
  write(file,changed);
  assert.match(run('build').stderr,/changed protected content/);
  assert.deepEqual(read(dest),bundle);
  write(file,draft);
  const result = run('build','M01');
  assert.equal(result.status,0,result.stderr);
  const output = read(dest);
  assert.equal(output.quizzes.M01.questions[0].question,'Revised Q0');
  assert.equal(output.quizzes.M01.notes, 'Bundle metadata');
  assert.deepEqual(output.quizzes.M01.questions.slice(6),bundle.quizzes.M01.questions.slice(6));
  output.quizzes.M01 = bundle.quizzes.M01;
  assert.deepEqual(output,bundle);
  assert.deepEqual(read('curriculum/index.json'), ['keep']);
});
