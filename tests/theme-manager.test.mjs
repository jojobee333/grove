/**
 * Theme Manager Tests
 * Tests for VS Code theme support and theme switching functionality
 * Note: Browser-specific behavior (DOM manipulation, localStorage) is tested via Playwright
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getAvailableThemes } from '../app/modules/theme-manager.js';

test('getAvailableThemes returns all supported themes', () => {
  const themes = getAvailableThemes();
  
  // Should have at least 6 themes
  assert.ok(Object.keys(themes).length >= 6, 'Should have at least 6 themes');
  
  // Should include baseline themes
  assert.ok(themes['dark-plus'], 'Should include Dark+');
  assert.ok(themes['light-plus'], 'Should include Light+');
  
  // Should include new themes (these will fail until implemented)
  assert.ok(themes['solarized-dark'], 'Should include Solarized Dark');
  assert.ok(themes['monokai'], 'Should include Monokai');
  assert.ok(themes['forest'], 'Should include Forest');
  assert.ok(themes['ocean'], 'Should include Ocean');
});

test('theme names have human-readable display labels', () => {
  const themes = getAvailableThemes();
  
  // Each theme should have a non-empty display name
  for (const [key, displayName] of Object.entries(themes)) {
    assert.ok(displayName && displayName.length > 0, `Theme ${key} should have a display name`);
  }
});

test('all theme keys are valid CSS identifiers', () => {
  const themes = getAvailableThemes();
  const validPattern = /^[a-z][a-z0-9-]*$/;
  
  for (const key of Object.keys(themes)) {
    assert.ok(validPattern.test(key), `Theme key ${key} should be a valid CSS identifier`);
  }
});
