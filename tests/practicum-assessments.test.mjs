import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assessmentEntries, computeQuizScore, validateQuizSchema } from '../app/modules/quiz.js';

test('Preserve module entries and list only supported course exams in order', () => {
  const course = { modules: [{ id: 'M01', has_assessment: true }, { id: 'M02' }] };
  const exam = { title: 'Exam', questions: [{}] };
  assert.deepEqual(assessmentEntries(course).map(x => x.id), ['M01']);
  const exams = { final: exam, CUM10: exam, CUM02: exam, M01: exam, PRE: exam, CUM01: {} };
  assert.deepEqual(assessmentEntries(course, exams).map(x => x.id), ['M01', 'CUM02', 'CUM10', 'final']);
  assert.equal(course.modules.length, 2);
});

test('All bundled practicum quizzes are reachable and score correctly', () => {
  const url = new URL('../curriculum/software-engineering-practicum/bundle.json', import.meta.url);
  const { course, quizzes } = JSON.parse(readFileSync(url, 'utf8'));
  const ids = assessmentEntries(course, quizzes).map(x => x.id);
  assert.deepEqual(ids, ['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'CUM01', 'final']);
  for (const id of ids) {
    const quiz = quizzes[id];
    validateQuizSchema(quiz);
    const answers = Object.fromEntries(quiz.questions.map(q => [q.id, q.correct]));
    assert.equal(computeQuizScore(quiz, answers).score, 100);
    assert.equal(computeQuizScore(quiz, {}).score, 0);
  }
});
