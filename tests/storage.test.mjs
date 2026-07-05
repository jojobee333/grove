import { test } from 'node:test';
import assert from 'node:assert/strict';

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

// ── Tests ──────────────────────────────────────────────────────────────────

test('storage module exports getJSON and setJSON', async () => {
  const { getJSON, setJSON } = await import('../app/modules/storage.js');
  assert.equal(typeof getJSON, 'function', 'getJSON should be a function');
  assert.equal(typeof setJSON, 'function', 'setJSON should be a function');
});

test('setJSON stores value as JSON string', async () => {
  const { setJSON } = await import('../app/modules/storage.js');
  const testData = { foo: 'bar', count: 42 };
  
  setJSON('test_key', testData);
  
  const stored = localStorage.getItem('test_key');
  assert.equal(stored, '{"foo":"bar","count":42}');
});

test('getJSON retrieves and parses stored value', async () => {
  const { getJSON, setJSON } = await import('../app/modules/storage.js');
  const testData = { items: [1, 2, 3], flag: true };
  
  setJSON('test_retrieve', testData);
  const retrieved = getJSON('test_retrieve');
  
  assert.deepEqual(retrieved, testData);
});

test('getJSON returns default value when key does not exist', async () => {
  const { getJSON } = await import('../app/modules/storage.js');
  localStorage.clear();
  
  const defaultValue = { empty: true };
  const result = getJSON('nonexistent_key', defaultValue);
  
  assert.deepEqual(result, defaultValue);
});

test('getJSON returns null when key does not exist and no default provided', async () => {
  const { getJSON } = await import('../app/modules/storage.js');
  localStorage.clear();
  
  const result = getJSON('missing_key');
  
  assert.equal(result, null);
});

test('getJSON handles malformed JSON gracefully', async () => {
  const { getJSON } = await import('../app/modules/storage.js');
  localStorage.setItem('bad_json', '{invalid json}');
  
  const defaultValue = { fallback: true };
  const result = getJSON('bad_json', defaultValue);
  
  assert.deepEqual(result, defaultValue);
});

test('getJSON handles malformed JSON without default', async () => {
  const { getJSON } = await import('../app/modules/storage.js');
  localStorage.setItem('bad_json_no_default', 'not valid json');
  
  const result = getJSON('bad_json_no_default');
  
  assert.equal(result, null);
});

test('setJSON handles null value', async () => {
  const { setJSON } = await import('../app/modules/storage.js');
  
  setJSON('null_test', null);
  const stored = localStorage.getItem('null_test');
  
  assert.equal(stored, 'null');
});

test('setJSON handles array values', async () => {
  const { getJSON, setJSON } = await import('../app/modules/storage.js');
  const arr = ['a', 'b', 'c'];
  
  setJSON('array_test', arr);
  const retrieved = getJSON('array_test');
  
  assert.deepEqual(retrieved, arr);
});

test('setJSON overwrites existing value', async () => {
  const { getJSON, setJSON } = await import('../app/modules/storage.js');
  
  setJSON('overwrite_test', { version: 1 });
  setJSON('overwrite_test', { version: 2 });
  const result = getJSON('overwrite_test');
  
  assert.deepEqual(result, { version: 2 });
});
