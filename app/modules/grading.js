/**
 * Four-button grading (Again/Hard/Good/Easy) layered over SM-2.
 * Pure functions — sm2Step stays the single source of scheduling truth.
 */

import { sm2Step } from './sm2.js';

export const LEECH_THRESHOLD = 4;

export const GRADES = [
  { id: 'again', label: 'Again', quality: 1, key: '1' },
  { id: 'hard',  label: 'Hard',  quality: 3, key: '2' },
  { id: 'good',  label: 'Good',  quality: 4, key: '3' },
  { id: 'easy',  label: 'Easy',  quality: 5, key: '4' },
];

/**
 * Map a grade id or legacy quality number (1/3/5) to a quality value.
 * @param {string|number} grade
 * @returns {number}
 */
export function gradeToQuality(grade) {
  if (typeof grade === 'number') return grade;
  return GRADES.find(g => g.id === grade)?.quality ?? 3;
}

import { todayKey } from './card-state.js';

const FIRST_STEPS = { 3: 1, 4: 2, 5: 3 };
const SECOND_STEPS = { 3: 3, 4: 6, 5: 8 };

function localDate(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return todayKey(d);
}

/**
 * Quality actually applied: using the hint caps a passing grade at `Hard`.
 * @param {string|number} grade
 * @param {boolean} [hintUsed]
 * @returns {number}
 */
export function effectiveQuality(grade, hintUsed = false) {
  const quality = gradeToQuality(grade);
  return hintUsed && quality > 3 ? 3 : quality;
}

/**
 * Apply a grade to an SR state. Using the hint caps the quality at "Hard",
 * so a hinted recall costs ease and never earns the Good/Easy bonus.
 *
 * @param {object} sr
 * @param {string|number} grade
 * @param {{ hintUsed?: boolean }} [opts]
 * @returns {{ sr: object, quality: number, correct: boolean }}
 */
export function gradeCard(sr, grade, { hintUsed = false } = {}) {
  const quality = effectiveQuality(grade, hintUsed);

  const next = sm2Step(sr, quality);
  const mature = (sr.reviews ?? 0) >= 2 && (sr.interval ?? 0) > 0;

  if (quality >= 3 && mature) {
    const prev = sr.interval;
    let interval = next.interval;
    if (quality === 3) interval = Math.max(1, Math.round(prev * 1.2));
    if (quality === 5) interval = Math.max(next.interval, Math.round(next.interval * 1.3));
    next.interval = interval;
  } else if (quality >= 3) {
    // Early reviews: keep Hard < Good <= Easy (plain SM-2 gives Hard and Good the same interval)
    const steps = (sr.reviews ?? 0) === 0 ? FIRST_STEPS : SECOND_STEPS;
    next.interval = steps[quality] ?? next.interval;
  }
  next.next_review = localDate(next.interval);

  return { sr: next, quality, correct: quality >= 3 };
}

/**
 * @param {{ lapses?: number }} sr
 * @param {number} [threshold]
 * @returns {boolean}
 */
export function isLeech(sr, threshold = LEECH_THRESHOLD) {
  return (sr?.lapses ?? 0) >= threshold;
}
