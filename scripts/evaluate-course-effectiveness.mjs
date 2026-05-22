#!/usr/bin/env node
/**
 * Grove Course Effectiveness Evaluator
 *
 * Evaluates structural and pedagogical quality for one or all courses in curriculum/,
 * and optionally combines this with learner outcomes from exported progress snapshots.
 *
 * Usage:
 *   node scripts/evaluate-course-effectiveness.mjs <slug>
 *   node scripts/evaluate-course-effectiveness.mjs --all
 *
 * Options:
 *   --progress <path>       Progress JSON for single-course evaluation
 *   --progress-dir <path>   Folder containing per-course progress snapshots named <slug>.json
 *   --out-dir <path>        Output directory (default: reports/effectiveness)
 */

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';
import { runMaterialQualityWorkflow } from './material-quality-agentic.mjs';

function parseArgs(argv) {
  const args = { all: false, slug: null, progress: null, progressDir: null, outDir: 'reports/effectiveness', agentic: true, calibration: 'scripts/evaluation-calibration.json' };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--all') {
      args.all = true;
      continue;
    }
    if (token === '--progress' && argv[i + 1]) {
      args.progress = argv[i + 1];
      i += 1;
      continue;
    }
    if (token === '--progress-dir' && argv[i + 1]) {
      args.progressDir = argv[i + 1];
      i += 1;
      continue;
    }
    if ((token === '--out-dir' || token === '--outDir') && argv[i + 1]) {
      args.outDir = argv[i + 1];
      i += 1;
      continue;
    }
    if (token === '--calibration' && argv[i + 1]) {
      args.calibration = argv[i + 1];
      i += 1;
      continue;
    }
    if (token === '--no-agentic') {
      args.agentic = false;
      continue;
    }
    if (!token.startsWith('--') && !args.slug) {
      args.slug = token;
    }
  }
  return args;
}

/**
 * Why: Domain-calibrated thresholds avoid punishing valid course styles with
 * one-size-fits-all evidence heuristics.
 */
function loadCalibrationConfig(calibrationPath) {
  const resolved = resolve(calibrationPath);
  if (!existsSync(resolved)) return null;
  return readJson(resolved);
}

function resolveCalibrationProfile(slug, topic, calibrationConfig) {
  if (!calibrationConfig || !calibrationConfig.profiles) {
    return { name: 'default', config: null };
  }

  const overrides = calibrationConfig.course_overrides || {};
  if (overrides[slug] && calibrationConfig.profiles[overrides[slug]]) {
    return { name: overrides[slug], config: calibrationConfig.profiles[overrides[slug]] };
  }

  const haystack = `${slug} ${topic || ''}`.toLowerCase();
  for (const rule of calibrationConfig.keyword_profiles || []) {
    const hits = (rule.keywords || []).some((keyword) => haystack.includes(String(keyword).toLowerCase()));
    if (hits && calibrationConfig.profiles[rule.profile]) {
      return { name: rule.profile, config: calibrationConfig.profiles[rule.profile] };
    }
  }

  const defaultName = calibrationConfig.default_profile;
  if (defaultName && calibrationConfig.profiles[defaultName]) {
    return { name: defaultName, config: calibrationConfig.profiles[defaultName] };
  }

  return { name: 'default', config: null };
}

function readJson(path) {
  const raw = readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw);
}

function pct(numerator, denominator) {
  if (!denominator) return 0;
  return numerator / denominator;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function targetBandScore(value, goodMin, goodMax, hardMax = null) {
  if (value >= goodMin && value <= goodMax) return 1;
  if (value < goodMin) return clamp(value / goodMin, 0, 1);
  if (hardMax && value > hardMax) return clamp((hardMax - value) / (hardMax - goodMax), 0, 1);
  return clamp(goodMax / value, 0, 1);
}

function toPoints(weight, normalized) {
  return Number((weight * clamp(normalized, 0, 1)).toFixed(2));
}

function grade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

function listCourseSlugs(curriculumRoot) {
  return readdirSync(curriculumRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((slug) => existsSync(join(curriculumRoot, slug, 'course.json')))
    .sort();
}

function getAssessmentFiles(assessmentsDir) {
  if (!existsSync(assessmentsDir)) return [];
  return readdirSync(assessmentsDir)
    .filter((file) => file.endsWith('.json'))
    .sort();
}

function findProgressPath({ slug, explicitProgress, progressDir, courseDir }) {
  if (explicitProgress) return resolve(explicitProgress);
  if (progressDir) {
    const candidate = resolve(join(progressDir, `${slug}.json`));
    if (existsSync(candidate)) return candidate;
    return null;
  }
  const defaultCandidate = join(courseDir, 'evaluation', 'progress.latest.json');
  if (existsSync(defaultCandidate)) return resolve(defaultCandidate);
  return null;
}

function getQuestionsFromQuiz(quizData) {
  return Array.isArray(quizData?.questions) ? quizData.questions : [];
}

function evaluateCourse(courseRoot, slug, progressPath, args, calibrationConfig) {
  const courseDir = join(courseRoot, slug);
  const course = readJson(join(courseDir, 'course.json'));
  const cards = existsSync(join(courseDir, 'cards.json')) ? readJson(join(courseDir, 'cards.json')).cards || [] : [];
  const concepts = existsSync(join(courseDir, 'concepts.json')) ? readJson(join(courseDir, 'concepts.json')).concepts || [] : [];
  const learner = existsSync(join(courseDir, 'learner.json')) ? readJson(join(courseDir, 'learner.json')) : (course.learner || {});
  const learningPathsData = existsSync(join(courseDir, 'learning-paths.json')) ? readJson(join(courseDir, 'learning-paths.json')) : null;
  const adaptiveRulesData = existsSync(join(courseDir, 'adaptive-rules.json')) ? readJson(join(courseDir, 'adaptive-rules.json')) : null;
  const applicationsData = existsSync(join(courseDir, 'applications.json')) ? readJson(join(courseDir, 'applications.json')) : null;

  const lessons = (course.modules || []).flatMap((module) => module.lessons || []);
  const lessonIds = new Set(lessons.map((lesson) => lesson.id));
  const moduleIds = new Set((course.modules || []).map((module) => module.id));

  const lessonDir = join(courseDir, 'lessons');
  const lessonFiles = existsSync(lessonDir)
    ? readdirSync(lessonDir).filter((file) => file.endsWith('.md'))
    : [];

  const lessonFilesCoverage = pct(lessonFiles.length, lessons.length);
  const lessonsWithConceptLinks = lessons.filter((lesson) => {
    const teaches = Array.isArray(lesson.teaches_concepts) ? lesson.teaches_concepts.length : 0;
    const reinforces = Array.isArray(lesson.reinforces_concepts) ? lesson.reinforces_concepts.length : 0;
    return teaches + reinforces > 0;
  }).length;
  const conceptLinkCoverage = pct(lessonsWithConceptLinks, lessons.length);

  const assessmentsDir = join(courseDir, 'assessments');
  const assessmentFiles = getAssessmentFiles(assessmentsDir);
  const quizModuleFiles = assessmentFiles.filter((file) => /^quiz-M\d+\.json$/i.test(file));
  const quizFinalFiles = assessmentFiles.filter((file) => /^quiz-FINAL\.json$/i.test(file));
  const challengeFiles = assessmentFiles.filter((file) => /^code-challenge-M\d+\.json$/i.test(file));

  const quizModuleData = quizModuleFiles.map((file) => readJson(join(assessmentsDir, file)));
  const moduleQuizCoverage = pct(quizModuleFiles.length, moduleIds.size);
  const questionCountsPerModule = quizModuleData.map((quiz) => getQuestionsFromQuiz(quiz).length);
  const avgQuestionsPerModule = questionCountsPerModule.length
    ? questionCountsPerModule.reduce((sum, count) => sum + count, 0) / questionCountsPerModule.length
    : 0;

  const allQuizQuestions = quizModuleData.flatMap((quiz) => getQuestionsFromQuiz(quiz));
  const finalQuestions = quizFinalFiles.length ? getQuestionsFromQuiz(readJson(join(assessmentsDir, quizFinalFiles[0]))) : [];
  const allQuestionsIncludingFinal = [...allQuizQuestions, ...finalQuestions];

  const constructedResponseCount = allQuestionsIncludingFinal.filter((question) =>
    question.type === 'short_answer' || question.type === 'essay'
  ).length;
  const constructedResponseRatio = pct(constructedResponseCount, allQuestionsIncludingFinal.length);

  const cardsByLesson = new Map();
  for (const card of cards) {
    if (!card.lesson) continue;
    const current = cardsByLesson.get(card.lesson) || 0;
    cardsByLesson.set(card.lesson, current + 1);
  }
  const cardsPerLesson = lessons.length ? cards.length / lessons.length : 0;
  const lessonsWithTwoOrMoreCards = lessons.filter((lesson) => (cardsByLesson.get(lesson.id) || 0) >= 2).length;
  const cardCoverage = pct(lessonsWithTwoOrMoreCards, lessons.length);

  const cardsWithSrShape = cards.filter((card) => {
    const sr = card.sr || {};
    return typeof sr.ease === 'number' && typeof sr.interval === 'number' && typeof sr.reviews === 'number';
  }).length;
  const srReadiness = pct(cardsWithSrShape, cards.length || 1);

  const challengeCoverage = pct(challengeFiles.length, moduleIds.size);
  const applications = applicationsData?.applications || [];
  const appModules = new Set(applications.map((item) => item.module).filter((moduleId) => moduleIds.has(moduleId)));
  const practicalCoverage = pct(appModules.size, moduleIds.size);

  const conceptIds = new Set(concepts.map((concept) => concept.id));
  const conceptsWithCard = new Set();
  const conceptsWithQuiz = new Set();

  for (const card of cards) {
    for (const conceptId of card.concepts || []) {
      if (conceptIds.has(conceptId)) conceptsWithCard.add(conceptId);
    }
  }
  for (const question of allQuestionsIncludingFinal) {
    for (const conceptId of question.concepts || []) {
      if (conceptIds.has(conceptId)) conceptsWithQuiz.add(conceptId);
    }
  }
  const quizConceptLinksPresent = conceptsWithQuiz.size > 0;
  const conceptCoverageByCardsAndQuizzes = (conceptIds.size && quizConceptLinksPresent)
    ? [...conceptIds].filter((conceptId) => conceptsWithCard.has(conceptId) && conceptsWithQuiz.has(conceptId)).length / conceptIds.size
    : null;

  const pathCount = (learningPathsData?.paths || []).length;
  const hasAdaptiveRules = !!adaptiveRulesData;
  const hasConceptGraph = conceptIds.size > 0;

  const prereqRefs = lessons.flatMap((lesson) => lesson.prerequisites || []);
  const validPrereqRefs = prereqRefs.filter((lessonId) => lessonIds.has(lessonId)).length;
  const prereqValidity = pct(validPrereqRefs, prereqRefs.length || 1);

  const learnerSessionCap = Number(learner.session_time_min || 0);
  const lessonsWithinSessionCap = learnerSessionCap > 0
    ? lessons.filter((lesson) => Number(lesson.estimated_minutes || 0) <= learnerSessionCap).length
    : lessons.length;
  const sessionFit = pct(lessonsWithinSessionCap, lessons.length || 1);

  const structureScore =
    toPoints(10, lessonFilesCoverage) +
    toPoints(8, moduleQuizCoverage) +
    toPoints(7, conceptLinkCoverage);

  const retrievalScore =
    toPoints(8, targetBandScore(cardsPerLesson, 3, 6, 10)) +
    toPoints(7, cardCoverage) +
    toPoints(5, srReadiness);

  const assessmentScore =
    toPoints(9, targetBandScore(avgQuestionsPerModule, 7, 12, 16)) +
    toPoints(6, targetBandScore(constructedResponseRatio, 0.2, 0.45, 0.7)) +
    toPoints(5, quizFinalFiles.length > 0 ? 1 : 0);

  const transferScore =
    toPoints(8, Math.max(challengeCoverage, practicalCoverage)) +
    toPoints(7, practicalCoverage);

  const adaptivityScore =
    toPoints(6, hasConceptGraph ? 1 : 0) +
    toPoints(5, pathCount > 0 ? 1 : 0) +
    toPoints(4, hasAdaptiveRules ? 1 : 0) +
    toPoints(5, prereqValidity);

  const contentQualityScore = Number((
    structureScore + retrievalScore + assessmentScore + transferScore + adaptivityScore
  ).toFixed(2));

  const calibrationProfile = resolveCalibrationProfile(slug, course.topic, calibrationConfig);

  const materialWorkflow = args.agentic
    ? runMaterialQualityWorkflow({
      courseDir,
      lessons,
      assessmentsDir,
      calibrationProfile: calibrationProfile.config,
      calibrationProfileName: calibrationProfile.name,
    })
    : null;
  const materialQualityScore = materialWorkflow?.materialQualityScore ?? null;

  let outcomes = null;
  if (progressPath && existsSync(progressPath)) {
    const progress = readJson(progressPath);
    const lessonCompleted = Object.keys(progress.lessons || {}).length;
    const lessonCompletionRate = pct(lessonCompleted, lessons.length || 1);

    const quizEntries = Object.values(progress.quizzes || {}).filter((item) => item && typeof item === 'object');
    const quizScores = quizEntries
      .map((item) => Number(item.score))
      .filter((value) => Number.isFinite(value));
    const avgQuizScore = quizScores.length
      ? quizScores.reduce((sum, score) => sum + score, 0) / quizScores.length
      : 0;
    const quizPassRate = quizEntries.length
      ? quizEntries.filter((item) => item.passed === true).length / quizEntries.length
      : 0;

    const conceptMasteryValues = Object.values(progress.conceptMastery || {}).filter((value) => typeof value === 'number');
    const avgConceptMastery = conceptMasteryValues.length
      ? conceptMasteryValues.reduce((sum, value) => sum + value, 0) / conceptMasteryValues.length
      : 0;

    const progressCardValues = Object.values(progress.cards || {}).filter((item) => item && typeof item === 'object');
    const totalReviews = progressCardValues.reduce((sum, item) => sum + Number(item.reviews || 0), 0);
    const totalLapses = progressCardValues.reduce((sum, item) => sum + Number(item.lapses || 0), 0);
    const lapseRate = totalReviews > 0 ? totalLapses / totalReviews : 1;
    const retentionProxy = totalReviews > 0 ? clamp(1 - lapseRate, 0, 1) : 0;

    const outcomeScore = Number((
      toPoints(20, lessonCompletionRate) +
      toPoints(25, avgQuizScore / 100) +
      toPoints(20, quizPassRate) +
      toPoints(20, avgConceptMastery) +
      toPoints(15, retentionProxy)
    ).toFixed(2));

    outcomes = {
      progressPath,
      lessonCompletionRate,
      avgQuizScore,
      quizPassRate,
      avgConceptMastery,
      totalReviews,
      totalLapses,
      retentionProxy,
      outcomeScore,
    };
  }

  const overallEffectivenessScore = Number((
    outcomes
      ? (contentQualityScore * 0.35) + ((materialQualityScore ?? contentQualityScore) * 0.35) + (outcomes.outcomeScore * 0.30)
      : (contentQualityScore * 0.55) + ((materialQualityScore ?? contentQualityScore) * 0.45)
  ).toFixed(2));

  const recommendations = [];
  if (moduleQuizCoverage < 1) recommendations.push('Add module quiz files so each module has direct assessment coverage.');
  if (cardsPerLesson < 3) recommendations.push('Increase retrieval opportunities to at least 3 cards per lesson on average.');
  if (constructedResponseRatio < 0.2) recommendations.push('Increase short-answer and essay prompts to measure synthesis, not just recognition.');
  if (!quizConceptLinksPresent && conceptIds.size > 0) {
    recommendations.push('Add concept tags to quiz questions so mastery evidence can be traced concept-by-concept.');
  } else if (conceptCoverageByCardsAndQuizzes !== null && conceptCoverageByCardsAndQuizzes < 0.7) {
    recommendations.push('Map each concept to both cards and quiz questions for tighter mastery loops.');
  }
  if (pathCount === 0) recommendations.push('Add learning paths to support fast-track and deep-dive learner profiles.');
  if (!hasAdaptiveRules) recommendations.push('Define adaptive-rules.json thresholds to make progression decisions explicit.');
  if (sessionFit < 0.8) recommendations.push('Re-balance lesson durations so most lessons fit the learner session-time cap.');
  if (outcomes && outcomes.lessonCompletionRate < 0.7) recommendations.push('Prioritize completion blockers: lesson length, sequencing friction, or missing guidance.');
  if (outcomes && outcomes.avgQuizScore < 70) recommendations.push('Improve instructional clarity and add remediation hints tied to weak concepts.');
  if (outcomes && outcomes.retentionProxy < 0.75) recommendations.push('Tune spaced-repetition density and revisit hard-card remediation content.');
  if (materialWorkflow?.recommendations?.length) {
    recommendations.push(...materialWorkflow.recommendations.slice(0, 5));
  }

  return {
    slug,
    topic: course.topic,
    evaluatedAt: new Date().toISOString(),
    counts: {
      modules: moduleIds.size,
      lessons: lessons.length,
      lessonFiles: lessonFiles.length,
      cards: cards.length,
      concepts: concepts.length,
      moduleQuizFiles: quizModuleFiles.length,
      finalQuizFiles: quizFinalFiles.length,
      challengeFiles: challengeFiles.length,
      learningPaths: pathCount,
      practicalApplications: applications.length,
    },
    metrics: {
      lessonFilesCoverage,
      moduleQuizCoverage,
      conceptLinkCoverage,
      cardsPerLesson,
      cardCoverage,
      srReadiness,
      avgQuestionsPerModule,
      constructedResponseRatio,
      challengeCoverage,
      practicalCoverage,
      conceptCoverageByCardsAndQuizzes,
      quizConceptLinksPresent,
      prereqValidity,
      sessionFit,
    },
    scores: {
      structureScore,
      retrievalScore,
      assessmentScore,
      transferScore,
      adaptivityScore,
      contentQualityScore,
      materialQualityScore,
      outcomeScore: outcomes?.outcomeScore ?? null,
      overallEffectivenessScore,
      grade: grade(overallEffectivenessScore),
    },
    materialWorkflow,
    calibrationProfile: calibrationProfile.name,
    outcomes,
    recommendations,
  };
}

function formatPct(value) {
  return `${Math.round((value || 0) * 100)}%`;
}

function buildMarkdownReport(results, args) {
  const lines = [];
  lines.push('# Grove Course Effectiveness Report');
  lines.push('');
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push(`Mode: ${args.all ? 'all courses' : `single course (${args.slug})`}`);
  lines.push('');

  const ranked = [...results].sort((a, b) => b.scores.overallEffectivenessScore - a.scores.overallEffectivenessScore);
  lines.push('## Scoreboard');
  lines.push('');
  lines.push('| Course | Overall | Grade | Content | Material | Outcomes |');
  lines.push('|---|---:|:---:|---:|---:|---:|');
  for (const item of ranked) {
    lines.push(`| ${item.slug} | ${item.scores.overallEffectivenessScore.toFixed(2)} | ${item.scores.grade} | ${item.scores.contentQualityScore.toFixed(2)} | ${item.scores.materialQualityScore === null ? 'n/a' : item.scores.materialQualityScore.toFixed(2)} | ${item.scores.outcomeScore === null ? 'n/a' : item.scores.outcomeScore.toFixed(2)} |`);
  }
  lines.push('');

  for (const item of ranked) {
    lines.push(`## ${item.slug}`);
    lines.push('');
    lines.push(`Topic: ${item.topic}`);
    lines.push(`Calibration profile: ${item.calibrationProfile || 'default'}`);
    lines.push(`Overall: ${item.scores.overallEffectivenessScore.toFixed(2)} (${item.scores.grade})`);
    lines.push(`Material quality (agentic): ${item.scores.materialQualityScore === null ? 'n/a' : item.scores.materialQualityScore.toFixed(2)}`);
    lines.push('');
    lines.push('### Core metrics');
    lines.push('');
    lines.push(`- Lesson file coverage: ${formatPct(item.metrics.lessonFilesCoverage)}`);
    lines.push(`- Module quiz coverage: ${formatPct(item.metrics.moduleQuizCoverage)}`);
    lines.push(`- Cards per lesson: ${item.metrics.cardsPerLesson.toFixed(2)}`);
    lines.push(`- Constructed response ratio: ${formatPct(item.metrics.constructedResponseRatio)}`);
    lines.push(`- Concept coverage by cards+quizzes: ${item.metrics.conceptCoverageByCardsAndQuizzes === null ? 'n/a (missing quiz concept tags)' : formatPct(item.metrics.conceptCoverageByCardsAndQuizzes)}`);
    lines.push(`- Session fit: ${formatPct(item.metrics.sessionFit)}`);
    if (item.outcomes) {
      lines.push(`- Lesson completion: ${formatPct(item.outcomes.lessonCompletionRate)}`);
      lines.push(`- Average quiz score: ${item.outcomes.avgQuizScore.toFixed(1)}%`);
      lines.push(`- Quiz pass rate: ${formatPct(item.outcomes.quizPassRate)}`);
      lines.push(`- Average concept mastery: ${formatPct(item.outcomes.avgConceptMastery)}`);
      lines.push(`- Retention proxy: ${formatPct(item.outcomes.retentionProxy)}`);
    } else {
      lines.push('- Outcomes: n/a (no progress snapshot supplied)');
    }
    lines.push('');
    if (item.materialWorkflow) {
      lines.push('### Agentic quality judgment');
      lines.push('');
      for (const agent of item.materialWorkflow.agents) {
        lines.push(`- ${agent.id}: ${agent.score.toFixed(2)}`);
      }
      lines.push(`- critic: ${item.materialWorkflow.critic.score.toFixed(2)}`);
      lines.push('');
    }
    lines.push('');
    lines.push('### Recommendations');
    lines.push('');
    if (item.recommendations.length === 0) {
      lines.push('- Maintain this baseline and re-run after each content revision.');
    } else {
      for (const recommendation of item.recommendations.slice(0, 6)) {
        lines.push(`- ${recommendation}`);
      }
    }
    lines.push('');
  }

  return lines.join('\n');
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.all && !args.slug) {
    console.error('Usage: node scripts/evaluate-course-effectiveness.mjs <slug> [--progress <path>] [--out-dir <path>]');
    console.error('   or: node scripts/evaluate-course-effectiveness.mjs --all [--progress-dir <path>] [--out-dir <path>]');
    process.exit(1);
  }

  const curriculumRoot = resolve('curriculum');
  const calibrationConfig = loadCalibrationConfig(args.calibration);
  if (!existsSync(curriculumRoot)) {
    console.error('Could not find curriculum directory in current working directory.');
    process.exit(1);
  }

  const slugs = args.all ? listCourseSlugs(curriculumRoot) : [args.slug];
  const results = [];
  const failures = [];

  for (const slug of slugs) {
    const courseDir = join(curriculumRoot, slug);
    if (!existsSync(join(courseDir, 'course.json'))) {
      failures.push({ slug, reason: 'course.json not found' });
      continue;
    }
    try {
      const progressPath = findProgressPath({
        slug,
        explicitProgress: !args.all ? args.progress : null,
        progressDir: args.progressDir,
        courseDir,
      });
      results.push(evaluateCourse(curriculumRoot, slug, progressPath, args, calibrationConfig));
    } catch (error) {
      failures.push({ slug, reason: error.message });
    }
  }

  const outDir = resolve(args.outDir);
  mkdirSync(outDir, { recursive: true });

  const report = {
    generatedAt: new Date().toISOString(),
    mode: args.all ? 'all' : 'single',
    evaluated: results.length,
    failed: failures,
    results,
  };

  writeFileSync(join(outDir, 'effectiveness-report.json'), JSON.stringify(report, null, 2));
  writeFileSync(join(outDir, 'effectiveness-report.md'), buildMarkdownReport(results, args));

  console.log(`Evaluated ${results.length} course(s).`);
  if (failures.length) {
    console.log(`Skipped ${failures.length} course(s) due to errors.`);
  }
  const top = [...results].sort((a, b) => b.scores.overallEffectivenessScore - a.scores.overallEffectivenessScore)[0];
  if (top) {
    console.log(`Top score: ${top.slug} (${top.scores.overallEffectivenessScore.toFixed(2)} / ${top.scores.grade})`);
  }
  console.log(`Wrote ${join(outDir, 'effectiveness-report.json')}`);
  console.log(`Wrote ${join(outDir, 'effectiveness-report.md')}`);
}

main();
