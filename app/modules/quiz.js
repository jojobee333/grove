/**
 * Pure quiz scoring logic.
 */

/**
 * Validate quiz schema — enforces MCQ-only questions.
 * @param {{ id: string, questions: Array<object> }} quiz
 * @throws {Error} If quiz contains non-MCQ questions
 */
export function validateQuizSchema(quiz) {
  if (!quiz.questions || quiz.questions.length === 0) {
    return; // Empty quiz is valid
  }

  const invalidQuestions = quiz.questions.filter(q => q.type !== 'mcq');
  
  if (invalidQuestions.length > 0) {
    const types = invalidQuestions.map(q => q.type).join(', ');
    throw new Error(`Quiz validation failed: Only MCQ questions are supported. Found: ${types}`);
  }
}

/**
 * Score a submitted quiz.
 * Only MCQ questions contribute to the numeric score.
 * Non-MCQ questions are self-assessed; their presence does not change the score.
 *
 * @param {{ questions: Array<object>, passing_score?: number }} quiz
 * @param {Record<string,string>} answers - { questionId: chosenOptionKey }
 * @returns {{ correct: number, total: number, score: number|null, passed: boolean }}
 */
export function computeQuizScore(quiz, answers) {
  const mcqs = (quiz.questions ?? []).filter(q => q.type === 'mcq');

  if (!mcqs.length) {
    return { correct: 0, total: 0, score: null, passed: true };
  }

  let correct = 0;
  for (const q of mcqs) {
    // Normalize correct answer: convert numeric index to letter key if needed
    let correctAnswer = q.correct;
    if (typeof correctAnswer === 'number') {
      const keys = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      correctAnswer = keys[correctAnswer];
    }
    
    if (answers[q.id] === correctAnswer) correct++;
  }

  const score  = Math.round((correct / mcqs.length) * 100);
  const passed = score >= (quiz.passing_score ?? 70);

  return { correct, total: mcqs.length, score, passed };
}

// The bundler stores course-wide quizzes outside the module list.
export function assessmentEntries(course, quizzes = {}) {
  const modules = course?.modules ?? [];
  const entries = modules.filter(m => m.has_assessment);
  const ids = new Set(modules.map(m => m.id));
  const exams = Object.keys(quizzes ?? {})
    .filter(id => /^(CUM[0-9]+|final)$/.test(id) && !ids.has(id) && quizzes[id]?.questions?.length)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  for (const id of exams) {
    entries.push({ id, title: String(quizzes[id].title || id) });
  }
  return entries;
}
