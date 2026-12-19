/**
 * Theme Manager
 * Handles theme selection, persistence, and syntax highlighting theme coordination
 */

const THEME_STORAGE_KEY = 'grove-theme';
const DEFAULT_THEME = 'dark-plus';
const HIGHLIGHTJS_CDN = 'https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/styles';
const THEMES = {
  'dark-plus': 'Calm dark',
  'light-plus': 'Calm light',
  'solarized-dark': 'Solarized Dark',
  'monokai': 'Monokai',
  'forest': 'Forest',
  'ocean': 'Ocean',
  'dark-pastel-forest': 'Dark Pastel Forest'
};

/**
 * Apply a theme to the document
 * @param {string} themeName - Theme identifier (e.g., 'dark-plus', 'monokai', 'ocean')
 */
export function setTheme(themeName, { persist = true } = {}) {
  if (!THEMES[themeName]) {
    console.warn(`Unknown theme: ${themeName}, falling back to ${DEFAULT_THEME}`);
    themeName = DEFAULT_THEME;
  }
  
  document.documentElement.setAttribute('data-theme', themeName);
  if (persist) localStorage.setItem(THEME_STORAGE_KEY, themeName);
  
  // Update syntax highlighting theme if highlight.js is loaded
  updateSyntaxTheme(themeName);
  
  // Update theme selector UI if it exists
  updateThemeSelector(themeName);
  document.dispatchEvent(new CustomEvent('grove:themechange', { detail: { theme: themeName } }));
}

/**
 * Get the currently active theme
 * @returns {string} Current theme identifier
 */
export function getTheme() {
  return document.documentElement.getAttribute('data-theme') || DEFAULT_THEME;
}

/**
 * Initialize theme system on page load
 * Reads saved preference or falls back to default
 */
export function initTheme() {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved && THEMES[saved]) { setTheme(saved); return; }
  // No saved choice: follow the OS preference without persisting it
  const prefersDark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  setTheme(prefersDark ? 'dark-plus' : 'light-plus', { persist: false });
}

export function isDarkTheme(themeName = getTheme()) {
  return themeName !== 'light-plus';
}

/**
 * Update highlight.js theme to match app theme
 * @param {string} themeName - Theme identifier
 */
function updateSyntaxTheme(themeName) {
  // Map Grove themes to highlight.js themes
  const darkThemes = ['dark-plus', 'solarized-dark', 'monokai', 'forest', 'ocean', 'dark-pastel-forest'];
  const isDark = darkThemes.includes(themeName);
  const hlTheme = isDark ? 'github-dark' : 'github';
  
  // Remove existing highlight.js theme link if present
  const existing = document.querySelector('link[href*="highlight"]');
  if (existing) {
    existing.remove();
  }
  
  // Add new theme link
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `${HIGHLIGHTJS_CDN}/${hlTheme}.min.css`;
  document.head.appendChild(link);
}

/**
 * Update theme selector UI state
 * @param {string} themeName - Active theme identifier
 */
function updateThemeSelector(themeName) {
  const selector = document.getElementById('theme-selector');
  if (selector) {
    selector.value = themeName;
  }
}

/**
 * Get list of available themes for UI
 * @returns {Object} Map of theme IDs to display names
 */
export function getAvailableThemes() {
  return { ...THEMES };
}
