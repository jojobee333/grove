/**
 * Learning-outcomes tracker. Pure functions.
 * Outcome progress blends lesson completion, concept mastery and quiz scores
 * for the modules an outcome maps to.
 */

const WEIGHTS = { lessons: 0.4, mastery: 0.4, quiz: 0.2 };

export function getOutcomes(course) {
  return Array.isArray(course?.outcomes) ? course.outcomes : [];
}

/** Modules mapped to an outcome (outcome.modules and/or module.outcome_ids). */
export function modulesForOutcome(course, outcome) {
  const ids = new Set(outcome.modules ?? []);
  for (const m of course?.modules ?? []) {
    if ((m.outcome_ids ?? []).includes(outcome.id)) ids.add(m.id);
  }
  return (course?.modules ?? []).filter(m => ids.has(m.id));
}

export function outcomesForModule(course, moduleId) {
  const mod = (course?.modules ?? []).find(m => m.id === moduleId);
  return getOutcomes(course).filter(o =>
    (o.modules ?? []).includes(moduleId) || (mod?.outcome_ids ?? []).includes(o.id));
}

/**
 * @param {object} course
 * @param {object} progress
 * @returns {Array<{ id: string, text: string, bloom: string, moduleIds: string[], progress: number, lessonsDone: number, lessonsTotal: number, mastery: number|null, quizScore: number|null, status: 'not-started'|'in-progress'|'achieved' }>}
 */
export function computeOutcomeProgress(course, progress) {
  const doneLessons = new Set(Object.keys(progress?.lessons ?? {}));
  const mastery = progress?.conceptMastery ?? {};

  return getOutcomes(course).map(outcome => {
    const modules = modulesForOutcome(course, outcome);
    const lessons = modules.flatMap(m => m.lessons ?? []);
    const lessonsDone = lessons.filter(l => doneLessons.has(l.id)).length;
    const lessonFrac = lessons.length ? lessonsDone / lessons.length : 0;

    const conceptIds = [...new Set(lessons.flatMap(l => l.teaches_concepts ?? []))];
    const masteryAvg = conceptIds.length
      ? conceptIds.reduce((s, c) => s + (mastery[c] ?? 0), 0) / conceptIds.length
      : null;

    const quizScores = modules
      .map(m => progress?.quizzes?.[m.id]?.score)
      .filter(s => typeof s === 'number')
      .map(s => Math.max(0, Math.min(1, s > 1 ? s / 100 : s)));
    const quizScore = quizScores.length ? quizScores.reduce((a, b) => a + b, 0) / quizScores.length : null;

    const parts = [[WEIGHTS.lessons, lessonFrac]];
    if (masteryAvg !== null) parts.push([WEIGHTS.mastery, masteryAvg]);
    if (quizScore !== null) parts.push([WEIGHTS.quiz, quizScore]);
    const weightSum = parts.reduce((s, [w]) => s + w, 0);
    const value = parts.reduce((s, [w, v]) => s + w * v, 0) / weightSum;

    const achieved = lessons.length > 0 && lessonsDone === lessons.length && value >= 0.8;
    const status = achieved ? 'achieved' : value > 0 ? 'in-progress' : 'not-started';

    return {
      id: outcome.id,
      text: outcome.text ?? '',
      bloom: outcome.bloom ?? '',
      moduleIds: modules.map(m => m.id),
      progress: value,
      lessonsDone,
      lessonsTotal: lessons.length,
      mastery: masteryAvg,
      quizScore,
      status,
    };
  });
}
