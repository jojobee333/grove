// ── Grove Storage Utilities ────────────────────────────────────────────────
// Unified localStorage + JSON serialization utilities.
// Eliminates duplicate localStorage.getItem + JSON.parse patterns across the codebase.

/**
 * Read and parse a JSON value from localStorage.
 * Returns the default value if the key doesn't exist or if parsing fails.
 * 
 * @param {string} key - The localStorage key
 * @param {*} defaultValue - Value to return if key is missing or invalid (default: null)
 * @returns {*} Parsed JSON value or defaultValue
 */
export function getJSON(key, defaultValue = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return defaultValue;
    return JSON.parse(raw);
  } catch {
    return defaultValue;
  }
}

/**
 * Stringify and write a value to localStorage as JSON.
 * 
 * @param {string} key - The localStorage key
 * @param {*} value - Value to serialize and store
 */
export function setJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
