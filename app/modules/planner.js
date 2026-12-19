/**
 * Grove learning-plan planner.
 * Pure functions — all dependencies passed as explicit parameters.
 */

import { getReviewableCards } from './cards.js';
import { todayKey, applyDailyLimits, isSuspended } from './card-state.js';

/**
 * Compute which modules have an unlocked, incomplete module check.
 *
 * @param {{ course: object, bundle: object, progress: object }} deps
 * @returns {Array<{ moduleId: string, moduleTitle: string, modcheck: object }>}
 */
export function computeUnlockedModchecks({ course, bundle, progress }) {
  if (!bundle) return [];
  const completed = new Set(Object.keys(progress.lessons ?? {}));
  const result    = [];

  for (const m of course.modules ?? []) {
    const mc = bundle.modchecks?.[m.id];
    if (!mc) continue;
    if (progress.modchecks?.[m.id]?.done) continue;

    const lessons = m.lessons ?? [];
    if (!lessons.length) continue;
    if (lessons.every(l => completed.has(l.id))) {
      result.push({ moduleId: m.id, moduleTitle: m.title, modcheck: mc });
    }
  }

  return result;
}

/**
 * Compute the learner's adaptive next-steps.
 *
 * @param {{
 *   course:        object,
 *   bundle:        object|null,
 *   cards:         Array<object>|null,
 *   concepts:      { concepts: Array<object> },
 *   adaptiveRules: object,
 *   learningPaths: { paths: Array<object> },
 *   progress:      object
 * }} deps
 * @returns {{
 *   nextLessons:       Array<object>,
 *   weakConcepts:      Array<object>,
 *   reviewQueue:       Array<object>,
 *   blockedByMastery:  Array<object>,
 *   unlockedModchecks: Array<object>
 * }}
 */
export function computeNextSteps({ course, bundle, cards, concepts, adaptiveRules, learningPaths, progress }) {

  const completedLessons = new Set(Object.keys(progress.lessons ?? {}));
  const conceptMastery   = progress.conceptMastery ?? {};

  // Restrict to selected learning path when one is active
  const selectedPath = progress.selectedPath ?? null;
  let pathLessonIds  = null;
  if (selectedPath) {
    const p = (learningPaths.paths ?? []).find(p => p.id === selectedPath);
    if (p?.lessons) pathLessonIds = new Set(p.lessons);
  }

  // Concepts introduced by already-completed lessons (used for milestone gates)
  const milestoneLessonIds  = new Set(course.learning_plan?.milestone_lessons ?? []);
  const introducedConcepts  = new Set();
  for (const m of course.modules ?? []) {
    for (const l of m.lessons ?? []) {
      if (completedLessons.has(l.id)) {
        (l.teaches_concepts ?? []).forEach(cid => introducedConcepts.add(cid));
      }
    }
  }

  // Unlockable lessons: prerequisites met, not yet done
  const nextLessons    = [];
  const blockedByMastery = [];

  for (const m of course.modules ?? []) {
    for (const l of m.lessons ?? []) {
      if (completedLessons.has(l.id)) continue;
      if (pathLessonIds && !pathLessonIds.has(l.id)) continue;

      const prereqs    = l.prerequisites ?? [];
      const unlockRule = l.unlock_rule ?? 'all_prerequisites_mastered';

      let unlocked = prereqs.length === 0;
      if (!unlocked && unlockRule === 'all_prerequisites_mastered') {
        unlocked = prereqs.every(pid => completedLessons.has(pid));
      } else if (!unlocked && unlockRule === 'any_prerequisite_mastered') {
        unlocked = prereqs.some(pid => completedLessons.has(pid));
      }
      if (!unlocked) continue;

      // Milestone mastery gate
      if (milestoneLessonIds.has(l.id) && introducedConcepts.size > 0) {
        const threshold = l.mastery_threshold ?? 0.75;
        const scores    = [...introducedConcepts].map(cid => conceptMastery[cid] ?? 0);
        const avg       = scores.reduce((s, v) => s + v, 0) / scores.length;
        if (avg < threshold) {
          const mod = course.modules.find(mod => mod.lessons?.some(x => x.id === l.id));
          blockedByMastery.push({ ...l, avgMastery: avg, threshold, moduleName: mod?.title ?? '' });
          continue;
        }
      }

      nextLessons.push(l);
    }
  }

  // Concepts introduced but mastery below 0.6
  const weakConcepts = [];
  for (const c of concepts.concepts ?? []) {
    const introduced = (c.introduced_in ?? []).some(lid => completedLessons.has(lid));
    if (!introduced) continue;
    const mastery = conceptMastery[c.id] ?? 0;
    if (mastery < 0.6) weakConcepts.push({ ...c, mastery });
  }
  weakConcepts.sort((a, b) => a.mastery - b.mastery);

  // Cards due for review today, limited to modules the learner has reached.
  const reviewQueue = getReviewableCards({ course, cards, progress });

  // Module checks unlocked (all lessons done, modcheck not completed)
  const unlockedModchecks = computeUnlockedModchecks({ course, bundle, progress });

  return { nextLessons, weakConcepts, reviewQueue, blockedByMastery, unlockedModchecks };
}

// ── STUDY PLANNER (expanding-interval forecast, workload, streak) ─────────────


export const DEFAULT_SPACING = '1-3-7-14-30';

/** "1-3-7-14-30" -> [1,3,7,14,30]; falls back to the default for bad input. */
export function parseSpacing(spacing) {
  const nums = String(spacing ?? '').split(/[-,\s]+/).map(Number).filter(n => Number.isFinite(n) && n > 0);
  return nums.length ? nums : DEFAULT_SPACING.split('-').map(Number);
}

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function mergedSr(card, progress) {
  return { next_review: null, reviews: 0, ...(card.sr ?? {}), ...(progress?.cards?.[card.id] ?? {}) };
}

/**
 * Forecast how many cards fall due on each of the next `days` days.
 * Overdue and never-reviewed cards count toward today. Suspended cards are skipped.
 * @returns {Array<{ date: string, count: number }>}
 */
export function forecastReviews(cards, progress, { days = 14, now = new Date() } = {}) {
  const keys = Array.from({ length: days }, (_, i) => todayKey(addDays(now, i)));
  const counts = Object.fromEntries(keys.map(k => [k, 0]));
  const today = keys[0];
  for (const card of cards ?? []) {
    if (isSuspended(progress?.cardMeta, card.id)) continue;
    const sr = mergedSr(card, progress);
    let key = sr.next_review ? String(sr.next_review).slice(0, 10) : today;
    if (key < today) key = today;
    if (key in counts) counts[key]++;
  }
  return keys.map(date => ({ date, count: counts[date] }));
}

/**
 * Expanding-interval review dates for completed lessons (e.g. 1-3-7-14-30 days
 * after completion) that still lie in the future window.
 * @returns {Array<{ date: string, lessonId: string, title: string, step: number }>}
 */
export function lessonReviewSchedule(course, progress, { spacing = DEFAULT_SPACING, days = 14, now = new Date() } = {}) {
  const steps = parseSpacing(spacing);
  const today = todayKey(now);
  const end = todayKey(addDays(now, days - 1));
  const out = [];
  for (const m of course?.modules ?? []) {
    for (const l of m.lessons ?? []) {
      const done = progress?.lessons?.[l.id]?.date;
      if (!done) continue;
      steps.forEach((step, i) => {
        const date = todayKey(addDays(new Date(done), step));
        if (date >= today && date <= end) out.push({ date, lessonId: l.id, title: l.title, step: i + 1 });
      });
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.lessonId.localeCompare(b.lessonId));
}

/**
 * Daily/weekly workload derived from course.study_plan.weekly_hours.
 * @returns {{ weeklyHours: number|null, weeklyMinutes: number, dailyMinutes: number, remainingMinutes: number, weeksRemaining: number|null, thisWeek: Array<object> }}
 */
export function computeWorkload(course, progress) {
  const plan = course?.study_plan ?? {};
  const weeklyHours = Number(plan.weekly_hours) > 0 ? Number(plan.weekly_hours) : null;
  const weeklyMinutes = weeklyHours ? Math.round(weeklyHours * 60) : 0;
  const remaining = (course?.modules ?? [])
    .flatMap(m => m.lessons ?? [])
    .filter(l => !progress?.lessons?.[l.id]);
  const remainingMinutes = remaining.reduce((s, l) => s + (Number(l.estimated_minutes) || 0), 0);

  const thisWeek = [];
  let budget = weeklyMinutes;
  for (const l of remaining) {
    const mins = Number(l.estimated_minutes) || 0;
    if (!weeklyMinutes || budget <= 0) break;
    thisWeek.push({ id: l.id, title: l.title, minutes: mins });
    budget -= mins;
  }

  return {
    weeklyHours,
    weeklyMinutes,
    dailyMinutes: weeklyMinutes ? Math.ceil(weeklyMinutes / 7) : 0,
    remainingMinutes,
    weeksRemaining: weeklyMinutes ? Math.ceil(remainingMinutes / weeklyMinutes) : null,
    thisWeek,
  };
}

/** Add today to a sorted unique list of study days (YYYY-MM-DD). */
export function recordStudyDay(studyDays, now = new Date()) {
  const key = todayKey(now);
  const days = Array.isArray(studyDays) ? studyDays : [];
  return days.includes(key) ? days : [...days, key].sort();
}

/**
 * Current/longest streak. A streak stays alive until the end of the day after
 * the last study day (so it is not "lost" before you have studied today).
 */
export function computeStreak(studyDays, now = new Date()) {
  const days = [...new Set(studyDays ?? [])].sort();
  const set = new Set(days);
  const today = todayKey(now);
  const studiedToday = set.has(today);

  let cursor = studiedToday ? new Date(now) : addDays(now, -1);
  let current = 0;
  while (set.has(todayKey(cursor))) {
    current++;
    cursor = addDays(cursor, -1);
  }

  let longest = 0;
  let run = 0;
  let prev = null;
  for (const d of days) {
    const expected = prev ? todayKey(addDays(new Date(`${prev}T12:00:00`), 1)) : null;
    run = prev && d === expected ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  return { current, longest, studiedToday };
}

/**
 * "Due today" summary honoring suspension and daily limits.
 * @returns {{ due: number, newCards: number, reviewCards: number, limited: number, capped: boolean }}
 */
export function summarizeToday({ course, cards, progress, now = new Date() }) {
  const due = getReviewableCards({ course, cards, progress, now });
  const limited = applyDailyLimits(due, progress, now);
  const newCards = limited.filter(c => (mergedSr(c, progress).reviews ?? 0) === 0).length;
  return { due: due.length, newCards, reviewCards: limited.length - newCards, limited: limited.length, capped: limited.length < due.length };
}