// Generates a minimal, valid v3.1 course on disk for validator/bundler tests.
import { mkdirSync, writeFileSync, rmSync } from 'fs';
import { join } from 'path';

export const SLUG = 'v31-demo';

const SECTIONS = ['Why this matters', 'Prior knowledge check', 'Core idea', 'Worked example', 'Try it', 'Common mistakes', 'Retrieval practice', 'Summary & links'];

function lessonMd(title, atom) {
  const filler = `Ownership keeps exactly one binding responsible for each value, so cleanup happens once and predictably (${atom}). `.repeat(8);
  return `# ${title}\n\n` + SECTIONS.map(s => `## ${s}\n\n${filler}\n`).join('\n');
}

const j = (o) => JSON.stringify(o, null, 2);

export function makeCourse(root, mutate = (files) => files) {
  const base = join(root, 'curriculum', SLUG);
  rmSync(root, { recursive: true, force: true });
  mkdirSync(join(base, 'lessons'), { recursive: true });
  mkdirSync(join(base, 'assessments'), { recursive: true });

  const lesson = (id, title, atoms, concept, prereq = []) => ({
    id, title, type: 'core', estimated_minutes: 20, description: title, atoms, outcome_ids: ['O1'],
    prerequisites: prereq, teaches_concepts: [concept], reinforces_concepts: [], mastery_threshold: 0.7,
    difficulty: 2, unlock_rule: prereq.length ? 'all_prerequisites_mastered' : 'always', review_after_days: [1, 3, 7, 14],
  });
  const mod = (id, title, lessons, extra = {}) => ({
    id, title, description: title, objectives: ['Explain the module topic'],
    overview: { why_it_matters: 'It prevents bugs.', by_the_end: ['Define it', 'Use it', 'Spot misuse'] },
    outcome_ids: ['O1'], lessons, module_project: { title: 'P', brief: 'Build a thing', deliverable: 'code' }, ...extra,
  });
  const check = [{ q: 'What is ownership?', a: 'One owner per value.' }, { q: 'What is a move?', a: 'Ownership transfer.' }, { q: 'What is drop?', a: 'Cleanup at scope end.' }];
  const files = {
    'course.json': {
      schema_version: '3.1', slug: SLUG, topic: 'Ownership Demo', summary: 'Demo', total_lessons: 2, total_estimated_hours: 0.7,
      outcomes: [{ id: 'O1', text: 'Apply ownership rules to fix compile errors', bloom: 'apply', modules: ['M01', 'M02'], lessons: ['L01', 'L02'] }],
      prerequisites_knowledge: ['Basic programming'], pretest: 'assessments/pretest.json',
      capstone: { title: 'Cap', brief: 'Build a CLI', rubric: ['Compiles'], deliverables: ['repo'] },
      study_plan: { weekly_hours: 4, spacing: '1-3-7-14-30', interleave: true },
      learning_plan: { milestone_lessons: ['L01'], suggested_schedule: '3/week' },
      modules: [
        mod('M01', 'Basics', [lesson('L01', 'Ownership', ['A001'], 'ownership')]),
        mod('M02', 'Borrowing', [lesson('L02', 'Borrowing', ['A002'], 'borrowing', ['L01'])], { entry_check: check }),
      ],
    },
    'concepts.json': { slug: SLUG, concepts: [
      { id: 'ownership', title: 'Ownership', depends_on: [], introduced_in: ['L01'], reinforced_in: [] },
      { id: 'borrowing', title: 'Borrowing', depends_on: ['ownership'], introduced_in: ['L02'], reinforced_in: [] },
    ] },
    'atoms.json': { slug: SLUG, atoms: [{ id: 'A001', concept: 'ownership' }, { id: 'A002', concept: 'borrowing' }] },
    'learner.json': { goal: 'apply', background: 'intermediate', session_time_min: 30 },
    'cards.json': { schema: 'grove-cards/2', slug: SLUG, total_cards: 2, cards: [
      { id: 'CARD-001', guid: 'a1b2c3d4e5f6', type: 'cloze', module: 'M01', lesson: 'L01', atom: 'A001', concept: 'ownership',
        front: 'In Rust, each value has exactly {{c1::one}} owner at a time.', cloze: 'In Rust, each value has exactly {{c1::one}} owner at a time.',
        back: 'one', extra: 'Single ownership makes cleanup deterministic.', bloom: 'remember', tags: ['module-M01'] },
      { id: 'CARD-002', guid: 'f6e5d4c3b2a1', type: 'application', module: 'M02', lesson: 'L02', atom: 'A002', concept: 'borrowing',
        front: 'A Rust function only reads a String argument, and the caller must keep using it afterwards. Should the parameter take String or &String?',
        back: 'Take a shared reference (&String), so ownership stays with the caller.', extra: 'Passing String by value would move it into the function.', bloom: 'apply', tags: ['module-M02'] },
    ] },
    'assessments/pretest.json': { id: 'pretest', kind: 'pretest', title: 'Pretest', questions: [
      { id: 'PT01', type: 'mcq', question: 'How many owners can a Rust value have at once?', options: { A: 'One', B: 'Two', C: 'Any number', D: 'Zero' }, correct: 'A', explanation: 'Exactly one.', concepts: ['ownership'], lesson_ref: 'L01' },
      { id: 'PT02', type: 'mcq', question: 'What does a shared reference let you do with the value?', options: { A: 'Read it without owning it', B: 'Free it', C: 'Move it', D: 'Mutate it freely' }, correct: 'A', explanation: 'Read-only access.', concepts: ['borrowing'], lesson_ref: 'L02' },
    ] },
    'assessments/quiz-M01.json': { id: 'quiz-M01', type: 'module', module: 'M01', title: 'Quiz', passing_score: 70, questions: [
      { id: 'Q01', type: 'mcq', difficulty: 'application', lesson_ref: 'L01', outcome_ids: ['O1'], concepts: ['ownership'], question: 'What happens to a value when its owner goes out of scope?', options: { A: 'It is dropped', B: 'It leaks', C: 'It is copied', D: 'Nothing' }, correct: 'A', explanation: 'Dropped.' },
    ] },
  };
  const out = mutate(files);
  for (const [rel, data] of Object.entries(out)) {
    if (data === null) continue;
    writeFileSync(join(base, rel), j(data), 'utf8');
  }
  writeFileSync(join(base, 'lessons', 'L01-ownership.md'), lessonMd('Ownership', 'A001'));
  writeFileSync(join(base, 'lessons', 'L02-borrowing.md'), lessonMd('Borrowing', 'A002'));
  return base;
}
