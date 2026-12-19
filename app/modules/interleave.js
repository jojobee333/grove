/**
 * Interleave cards across modules (and concepts within a module) so
 * consecutive cards rarely share a topic. Deterministic given a seed.
 */

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, rand) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Round-robin across modules; within each module cards are shuffled and
 * spread across their concept key. Input is not mutated.
 *
 * @param {Array<object>} cards
 * @param {{ seed?: number }} [opts]
 * @returns {Array<object>}
 */
export function interleaveCards(cards, { seed = 1 } = {}) {
  const rand = mulberry32(seed);
  const byModule = new Map();
  for (const card of cards ?? []) {
    const key = card.module ?? '';
    if (!byModule.has(key)) byModule.set(key, []);
    byModule.get(key).push(card);
  }

  const lanes = [...byModule.values()].map(list => {
    const byConcept = new Map();
    for (const card of shuffle(list, rand)) {
      const key = card.concept ?? card.lesson ?? '';
      if (!byConcept.has(key)) byConcept.set(key, []);
      byConcept.get(key).push(card);
    }
    return roundRobin([...byConcept.values()]);
  });

  return roundRobin(shuffle(lanes, rand));
}

function roundRobin(lists) {
  const out = [];
  const queues = lists.map(l => [...l]);
  let remaining = queues.reduce((n, q) => n + q.length, 0);
  while (remaining > 0) {
    for (const q of queues) {
      if (q.length) {
        out.push(q.shift());
        remaining--;
      }
    }
  }
  return out;
}
