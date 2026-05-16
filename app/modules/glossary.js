// ── Grove Glossary ─────────────────────────────────────────────────────────
// Pure functions for working with a course glossary.
// Each glossary entry has the shape: { term: string, definition: string }
// The glossary data array is passed as the first argument to all functions
// so the functions remain stateless and testable.

/**
 * Look up a single term by exact name (case-insensitive).
 * @param {{ term: string, definition: string }[]} glossary
 * @param {string} query - Term name to look up.
 * @returns {{ term: string, definition: string } | null}
 */
export function lookup(glossary, query) {
  const q = query.trim().toLowerCase();
  return glossary.find(e => e.term.toLowerCase() === q) ?? null;
}

/**
 * Search for terms whose name or definition contains the query string.
 * An empty query returns all terms unchanged.
 * @param {{ term: string, definition: string }[]} glossary
 * @param {string} query
 * @returns {{ term: string, definition: string }[]}
 */
export function searchTerms(glossary, query) {
  const q = query.trim().toLowerCase();
  if (!q) return glossary.slice();
  return glossary.filter(
    e => e.term.toLowerCase().includes(q) || e.definition.toLowerCase().includes(q)
  );
}

/**
 * Return all glossary terms sorted alphabetically by term name.
 * Does not mutate the input array.
 * @param {{ term: string, definition: string }[]} glossary
 * @returns {{ term: string, definition: string }[]}
 */
export function listAll(glossary) {
  return [...glossary].sort((a, b) =>
    a.term.toLowerCase().localeCompare(b.term.toLowerCase())
  );
}
