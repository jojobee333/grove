/**
 * Per-card learner state (suspend / flag / leech) and daily limits.
 * Stored in progress.cardMeta and progress.settings / progress.daily.
 * Pure functions: each returns a NEW progress-slice, never mutates input.
 */

export const DEFAULT_SETTINGS = { newPerDay: 20, reviewsPerDay: 200, freeRecall: false };

export function todayKey(now = new Date()) {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getSettings(progress) {
  return { ...DEFAULT_SETTINGS, ...(progress?.settings ?? {}) };
}

export function updateSettings(settings, patch) {
  const next = { ...DEFAULT_SETTINGS, ...(settings ?? {}), ...patch };
  next.newPerDay = Math.max(0, Math.floor(Number(next.newPerDay) || 0));
  next.reviewsPerDay = Math.max(0, Math.floor(Number(next.reviewsPerDay) || 0));
  next.freeRecall = !!next.freeRecall;
  return next;
}

export function getCardMeta(cardMeta, cardId) {
  return cardMeta?.[cardId] ?? {};
}

export function isSuspended(cardMeta, cardId) {
  return !!cardMeta?.[cardId]?.suspended;
}

export function isFlagged(cardMeta, cardId) {
  return !!cardMeta?.[cardId]?.flagged;
}

export function setSuspended(cardMeta, cardId, suspended = true) {
  return { ...(cardMeta ?? {}), [cardId]: { ...getCardMeta(cardMeta, cardId), suspended: !!suspended } };
}

/**
 * Flag (or unflag when `flagged` is false) a card as a bad card with a note.
 */
export function flagCard(cardMeta, cardId, note = '', flagged = true, now = new Date()) {
  const prev = getCardMeta(cardMeta, cardId);
  const meta = { ...prev, flagged: !!flagged, flagNote: flagged ? String(note ?? '').trim() : '' };
  meta.flaggedAt = flagged ? now.toISOString() : null;
  return { ...(cardMeta ?? {}), [cardId]: meta };
}

/**
 * Flagged cards with their notes — consumed by export / lint feedback.
 * @returns {Array<{ id: string, note: string, flaggedAt: string|null }>}
 */
export function listFlagged(cardMeta) {
  return Object.entries(cardMeta ?? {})
    .filter(([, m]) => m.flagged)
    .map(([id, m]) => ({ id, note: m.flagNote ?? '', flaggedAt: m.flaggedAt ?? null }));
}

/** Counters for today (reset automatically on a new day). */
export function getDaily(daily, now = new Date()) {
  const key = todayKey(now);
  return daily?.date === key ? { date: key, newDone: daily.newDone ?? 0, reviewsDone: daily.reviewsDone ?? 0 } : { date: key, newDone: 0, reviewsDone: 0 };
}

/** Record that `card` (state *before* grading) was reviewed. */
export function recordReview(daily, wasNew, now = new Date()) {
  const cur = getDaily(daily, now);
  return wasNew ? { ...cur, newDone: cur.newDone + 1 } : { ...cur, reviewsDone: cur.reviewsDone + 1 };
}

const isNew = card => (card.sr?.reviews ?? 0) === 0;

/**
 * Drop suspended cards and enforce the remaining daily new/review budget.
 * Cards with sr.reviews===0 count as "new".
 *
 * @param {Array<object>} cards - candidate (due) cards, already ordered
 * @param {object} progress
 * @param {Date} [now]
 * @returns {Array<object>}
 */
export function applyDailyLimits(cards, progress, now = new Date()) {
  const settings = getSettings(progress);
  const daily = getDaily(progress?.daily, now);
  let newLeft = Math.max(0, settings.newPerDay - daily.newDone);
  let revLeft = Math.max(0, settings.reviewsPerDay - daily.reviewsDone);
  const out = [];
  for (const card of cards ?? []) {
    if (isSuspended(progress?.cardMeta, card.id)) continue;
    if (isNew(card)) {
      if (newLeft <= 0) continue;
      newLeft--;
    } else {
      if (revLeft <= 0) continue;
      revLeft--;
    }
    out.push(card);
  }
  return out;
}
