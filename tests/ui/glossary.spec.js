// tests/ui/glossary.spec.js
// Playwright test for the glossary nav item and view.
// Run: npx playwright test tests/ui/glossary.spec.js

import { test, expect } from '@playwright/test';

test('glossary nav button exists in the HTML', async ({ page }) => {
  await page.goto('/');
  // The nav button must exist (hidden by default, shown after bundle load).
  // This test fails until #nav-glossary is added to index.html.
  await expect(page.locator('#nav-glossary')).toHaveCount(1);
});
