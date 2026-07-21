/**
 * @file Unit tests for Practice Sandbox module
 * @description Tests sandbox rendering, version management, export/import
 */

import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';

// ── Mock localStorage for Node.js environment ──────────────────────────────
class LocalStorageMock {
  constructor() {
    this.store = {};
  }
  getItem(key) {
    return this.store[key] || null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
  removeItem(key) {
    delete this.store[key];
  }
  clear() {
    this.store = {};
  }
}

global.localStorage = new LocalStorageMock();

// Module under test
import {
  renderSandboxView,
  saveVersion,
  loadVersion,
  listVersions,
  exportCode,
  importCode,
  clearSandbox
} from '../app/modules/sandbox.js';

describe('Sandbox Rendering', () => {
  it('renders sandbox HTML with editor container', () => {
    const html = renderSandboxView();
    assert.ok(html.includes('id="sandbox-editor"'), 'Should include editor container');
    assert.ok(html.includes('class="sandbox-container"'), 'Should include sandbox container');
  });

  it('renders language selector with JS, Python, HTML options', () => {
    const html = renderSandboxView();
    assert.ok(html.includes('select'), 'Should include language selector');
    assert.ok(html.includes('JavaScript'), 'Should include JavaScript option');
    assert.ok(html.includes('Python'), 'Should include Python option');
    assert.ok(html.includes('HTML'), 'Should include HTML option');
  });

  it('renders version history dropdown', () => {
    const html = renderSandboxView();
    assert.ok(html.includes('id="sandbox-version-history"'), 'Should include version selector');
  });

  it('renders export and import buttons', () => {
    const html = renderSandboxView();
    assert.ok(html.includes('Export'), 'Should include export button');
    assert.ok(html.includes('Import'), 'Should include import button');
  });

  it('renders iframe preview container', () => {
    const html = renderSandboxView();
    assert.ok(html.includes('id="sandbox-preview"'), 'Should include preview iframe');
  });
});

describe('Version Management', () => {
  it('saveVersion stores code with timestamp and language', () => {
    const code = 'console.log("hello");';
    const language = 'javascript';
    const versionId = saveVersion(code, language);
    assert.ok(versionId, 'Should return version ID');
    assert.match(versionId, /^\d{13}-\d+$/, 'Version ID should be timestamp-counter format');
  });

  it('loadVersion retrieves stored code snapshot', () => {
    const code = 'print("test")';
    const language = 'python';
    const versionId = saveVersion(code, language);
    const loaded = loadVersion(versionId);
    assert.strictEqual(loaded.code, code, 'Should retrieve exact code');
    assert.strictEqual(loaded.language, language, 'Should retrieve language');
  });

  it('listVersions returns sorted array of versions', () => {
    clearSandbox(); // Reset
    saveVersion('v1', 'javascript');
    saveVersion('v2', 'python');
    const versions = listVersions();
    assert.ok(Array.isArray(versions), 'Should return array');
    assert.strictEqual(versions.length, 2, 'Should have 2 versions');
    // Timestamps may be equal in rapid succession; check they're in descending order
    assert.ok(versions[0].timestamp >= versions[1].timestamp, 'Should be reverse chronological');
  });

  it('listVersions limits to 20 most recent versions', () => {
    clearSandbox();
    for (let i = 0; i < 25; i++) {
      saveVersion(`version ${i}`, 'javascript');
    }
    const versions = listVersions();
    assert.strictEqual(versions.length, 20, 'Should cap at 20 versions');
  });
});

describe('Export/Import', () => {
  it('exportCode returns JSON string with code and metadata', () => {
    const code = 'const x = 42;';
    const language = 'javascript';
    const exported = exportCode(code, language);
    const parsed = JSON.parse(exported);
    assert.strictEqual(parsed.code, code, 'Should export code');
    assert.strictEqual(parsed.language, language, 'Should export language');
    assert.ok(parsed.timestamp, 'Should include timestamp');
  });

  it('importCode parses JSON and returns code + language', () => {
    const json = JSON.stringify({ code: 'print(123)', language: 'python', timestamp: Date.now() });
    const imported = importCode(json);
    assert.strictEqual(imported.code, 'print(123)', 'Should parse code');
    assert.strictEqual(imported.language, 'python', 'Should parse language');
  });

  it('importCode throws on invalid JSON', () => {
    assert.throws(() => {
      importCode('not valid json');
    }, /JSON/, 'Should throw on invalid JSON');
  });

  it('importCode throws on missing required fields', () => {
    assert.throws(() => {
      importCode(JSON.stringify({ code: 'test' })); // missing language
    }, /language/, 'Should require language field');
  });
});

describe('Storage Integration', () => {
  it('saveVersion persists to localStorage', () => {
    const code = 'test code';
    const versionId = saveVersion(code, 'javascript');
    // In real browser, this would check localStorage directly
    // For unit test, verify via loadVersion
    const loaded = loadVersion(versionId);
    assert.ok(loaded, 'Should persist and retrieve from storage');
  });

  it('clearSandbox removes all versions from storage', () => {
    saveVersion('v1', 'javascript');
    saveVersion('v2', 'python');
    clearSandbox();
    const versions = listVersions();
    assert.strictEqual(versions.length, 0, 'Should remove all versions');
  });
});
