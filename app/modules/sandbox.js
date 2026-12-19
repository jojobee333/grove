/**
 * @file Practice Sandbox module
 * @description Provides code editor with version history, export/import, and preview
 */

import { getJSON, setJSON } from './storage.js';

const SANDBOX_STORAGE_KEY = 'grove:sandbox';
const MAX_VERSIONS = 20;
let versionCounter = 0; // Ensure unique IDs even when Date.now() is same

/**
 * Renders the Practice Sandbox view HTML
 * @returns {string} HTML markup for sandbox editor and controls
 */
export function renderSandboxView() {
  return `
    <div class="sandbox-container">
      <div class="sandbox-header">
        <h1>Practice Sandbox</h1>
        <p class="sandbox-lede">Write and test code freely. Your work is kept in this browser.</p>
        <div class="sandbox-controls">
          <label>
            Language
            <select id="sandbox-language-selector" class="sandbox-language-selector">
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="html">HTML/CSS/JS</option>
            </select>
          </label>
          
          <label>
            Version history
            <select id="sandbox-version-history" class="sandbox-version-selector">
              <option value="">Current (unsaved)</option>
            </select>
          </label>

          <div class="sandbox-actions">
            <button id="sandbox-export-btn" class="btn btn-secondary">Export</button>
            <button id="sandbox-import-btn" class="btn btn-secondary">Import</button>
            <button id="sandbox-prompt-builder-btn" class="btn btn-secondary">Prompt Builder</button>
            <button id="sandbox-clear-btn" class="btn btn-danger">Clear All</button>
          </div>
          <input type="file" id="sandbox-import-input" style="display: none;" accept=".js,.py,.html,.txt">
        </div>
      </div>

      <div class="sandbox-editor-wrapper">
        <textarea id="sandbox-editor" class="sandbox-editor" placeholder="Start coding..." spellcheck="false"></textarea>
      </div>

      <div id="sandbox-preview-panel" class="sandbox-preview-container" style="display: none;">
        <h3>Preview</h3>
        <button id="sandbox-run-preview-btn" class="btn-primary">Run</button>
        <iframe id="sandbox-preview" sandbox="allow-scripts" class="sandbox-preview-iframe"></iframe>
      </div>

      <div id="sandbox-prompt-dialog" class="modal" style="display: none;">
        <div class="modal-content">
          <h3>Generate AI Prompt</h3>
          <label>What do you need help with?
            <textarea id="sandbox-problem-description" rows="3" placeholder="Describe your problem or question..."></textarea>
          </label>
          <div class="modal-actions">
            <button id="sandbox-copy-prompt-btn" class="btn-primary">Copy Prompt</button>
            <button id="sandbox-close-prompt-dialog-btn" class="btn-secondary">Cancel</button>
          </div>
        </div>
      </div>

      <div class="sandbox-help">
        <p><strong>Keyboard shortcuts</strong></p>
        <ul>
          <li><kbd>Ctrl+S</kbd> / <kbd>Cmd+S</kbd>: Save current version</li>
          <li><kbd>Ctrl+Enter</kbd>: Run code (JavaScript/Python)</li>
        </ul>
      </div>
    </div>
  `;
}

/**
 * Saves current code as a versioned snapshot
 * @param {string} code - Code to save
 * @param {string} language - Language of the code
 * @returns {string} Version ID (timestamp)
 */
export function saveVersion(code, language) {
  const timestamp = Date.now();
  const versionId = `${timestamp}-${versionCounter++}`;
  const versions = getSandboxData().versions || {};
  
  versions[versionId] = {
    code,
    language,
    timestamp: Number.parseInt(timestamp, 10)
  };

  // Keep only MAX_VERSIONS most recent
  const sortedIds = Object.keys(versions).sort((a, b) => Number.parseInt(b, 10) - Number.parseInt(a, 10));
  if (sortedIds.length > MAX_VERSIONS) {
    const toDelete = sortedIds.slice(MAX_VERSIONS);
    toDelete.forEach(id => delete versions[id]);
  }

  setSandboxData({ versions });
  return versionId;
}

/**
 * Loads a saved code version
 * @param {string} versionId - Version ID to load
 * @returns {{code: string, language: string, timestamp: number} | null}
 */
export function loadVersion(versionId) {
  const versions = getSandboxData().versions || {};
  return versions[versionId] || null;
}

/**
 * Lists all saved versions in reverse chronological order
 * @returns {Array<{id: string, code: string, language: string, timestamp: number}>}
 */
export function listVersions() {
  const versions = getSandboxData().versions || {};
  const sorted = Object.entries(versions)
    .map(([id, data]) => ({ id, ...data }))
    .sort((a, b) => {
      // Sort by timestamp first, then by ID (which includes counter) for deterministic ordering
      if (b.timestamp !== a.timestamp) {
        return b.timestamp - a.timestamp;
      }
      return b.id.localeCompare(a.id);
    })
    .slice(0, MAX_VERSIONS);
  
  return sorted;
}

/**
 * Exports code and metadata as JSON string
 * @param {string} code - Code to export
 * @param {string} language - Language of the code
 * @returns {string} JSON string
 */
export function exportCode(code, language) {
  return JSON.stringify({
    code,
    language,
    timestamp: Date.now(),
    source: 'grove-sandbox'
  }, null, 2);
}

/**
 * Imports code from JSON string
 * @param {string} json - JSON string containing code and metadata
 * @returns {{code: string, language: string}}
 * @throws {Error} If JSON is invalid or missing required fields
 */
export function importCode(json) {
  let parsed;
  try {
    parsed = JSON.parse(json);
  } catch (err) {
    throw new Error('Invalid JSON format');
  }

  if (!parsed.code || !parsed.language) {
    throw new Error('Missing required fields: code and language');
  }

  return {
    code: parsed.code,
    language: parsed.language
  };
}

/**
 * Clears all saved versions from storage
 */
export function clearSandbox() {
  setSandboxData({ versions: {} });
}

/**
 * Gets sandbox data from localStorage
 * @private
 * @returns {{versions: Object}}
 */
function getSandboxData() {
  return getJSON(SANDBOX_STORAGE_KEY) || { versions: {} };
}

/**
 * Sets sandbox data to localStorage
 * @private
 * @param {{versions: Object}} data
 */
function setSandboxData(data) {
  setJSON(SANDBOX_STORAGE_KEY, data);
}
