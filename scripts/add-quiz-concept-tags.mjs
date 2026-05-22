#!/usr/bin/env node
/**
 * Add missing quiz question concept tags by mapping lesson_ref to course lesson concepts.
 *
 * Usage:
 *   node scripts/add-quiz-concept-tags.mjs <slug> [--write]
 *   node scripts/add-quiz-concept-tags.mjs --all [--write]
 */

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';

function parseArgs(argv) {
  const args = { all: false, slug: null, write: false };
  for (const token of argv) {
    if (token === '--all') args.all = true;
    else if (token === '--write') args.write = true;
    else if (!token.startsWith('--') && !args.slug) args.slug = token;
  }
  return args;
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
}

function uniq(values) {
  return [...new Set(values.filter(Boolean))];
}

function extractLessonIds(ref) {
  if (!ref || typeof ref !== 'string') return [];
  return uniq(ref.match(/L\d+/g) || []);
}

function listSlugs(curriculumRoot) {
  return readdirSync(curriculumRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((slug) => existsSync(join(curriculumRoot, slug, 'course.json')))
    .sort();
}

/**
 * Why: Concept tagging must be lesson-grounded, otherwise downstream mastery metrics
 * become noisy and non-actionable.
 */
function buildLessonConceptMap(course) {
  const map = new Map();
  const moduleMap = new Map();
  for (const module of course.modules || []) {
    const moduleConcepts = [];
    for (const lesson of module.lessons || []) {
      const concepts = uniq([...(lesson.teaches_concepts || []), ...(lesson.reinforces_concepts || [])]);
      map.set(lesson.id, concepts);
      moduleConcepts.push(...concepts);
    }
    moduleMap.set(module.id, uniq(moduleConcepts));
  }
  return { lessonConceptMap: map, moduleConceptMap: moduleMap };
}

/**
 * Why: This applies a deterministic concept-derivation policy so missing tags can be
 * repaired at scale without manual editing drift.
 */
function patchQuizFile(path, course, lessonConceptMap, moduleConceptMap) {
  const quiz = readJson(path);
  const moduleConcepts = moduleConceptMap.get(quiz.module) || [];
  let changed = 0;

  for (const question of quiz.questions || []) {
    const existing = Array.isArray(question.concepts) ? question.concepts : [];
    if (existing.length > 0) continue;

    const lessonIds = extractLessonIds(question.lesson_ref);
    const derived = [];
    for (const lessonId of lessonIds) {
      derived.push(...(lessonConceptMap.get(lessonId) || []));
    }

    const concepts = uniq(derived.length > 0 ? derived : moduleConcepts);
    if (concepts.length === 0) continue;
    question.concepts = concepts;
    changed += 1;
  }

  return { quiz, changed };
}

/**
 * Why: A single entrypoint supports dry-run auditing and write mode for safe rollout.
 */
function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.all && !args.slug) {
    console.error('Usage: node scripts/add-quiz-concept-tags.mjs <slug> [--write]');
    console.error('   or: node scripts/add-quiz-concept-tags.mjs --all [--write]');
    process.exit(1);
  }

  const curriculumRoot = resolve('curriculum');
  const slugs = args.all ? listSlugs(curriculumRoot) : [args.slug];
  let filesUpdated = 0;
  let questionsTagged = 0;

  for (const slug of slugs) {
    const courseDir = join(curriculumRoot, slug);
    const coursePath = join(courseDir, 'course.json');
    if (!existsSync(coursePath)) continue;

    const course = readJson(coursePath);
    const assessmentsDir = join(courseDir, 'assessments');
    if (!existsSync(assessmentsDir)) continue;

    const { lessonConceptMap, moduleConceptMap } = buildLessonConceptMap(course);
    const quizFiles = readdirSync(assessmentsDir)
      .filter((file) => /^quiz-.*\.json$/i.test(file))
      .sort();

    for (const file of quizFiles) {
      const filePath = join(assessmentsDir, file);
      const { quiz, changed } = patchQuizFile(filePath, course, lessonConceptMap, moduleConceptMap);
      if (changed > 0) {
        questionsTagged += changed;
        filesUpdated += 1;
        if (args.write) {
          writeFileSync(filePath, `${JSON.stringify(quiz, null, 2)}\n`);
        }
      }
    }
  }

  console.log(`Quiz files with new concept tags: ${filesUpdated}`);
  console.log(`Questions tagged: ${questionsTagged}`);
  console.log(args.write ? 'Changes were written to disk.' : 'Dry run only. Re-run with --write to apply.');
}

main();
