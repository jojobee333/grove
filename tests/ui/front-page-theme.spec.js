/**
 * Front Page Theme Switcher Test
 * Verifies theme switcher is present on the bundle listing front page (index.html)
 */

import { test, expect } from '@playwright/test';

test.describe('Front Page Theme Switcher', () => {
  test('theme switcher is visible on front page (bundle listing)', async ({ page }) => {
    // Navigate to the front page (bundle listing)
    await page.goto('/');
    
    // The theme selector should be visible
    const themeSelector = page.locator('#theme-selector');
    await expect(themeSelector).toBeVisible();
    
    // Should have all 6 theme options
    const options = await themeSelector.locator('option').count();
    expect(options).toBeGreaterThanOrEqual(6);
  });

  test('theme switching works on front page', async ({ page }) => {
    await page.goto('/');
    
    // Change theme to monokai
    await page.selectOption('#theme-selector', 'monokai');
    
    // Verify data-theme attribute is set
    const theme = await page.getAttribute('html', 'data-theme');
    expect(theme).toBe('monokai');
  });

  test('theme persists when navigating from front page to app', async ({ page }) => {
    // Set theme on front page
    await page.goto('/');
    await page.selectOption('#theme-selector', 'ocean');
    
    // Navigate to app by clicking a course
    const firstCourse = page.locator('.btn-primary').first();
    if (await firstCourse.isVisible()) {
      await firstCourse.click();
      
      // Wait for app to load
      await page.waitForTimeout(2000);
      
      // Theme should still be ocean
      const theme = await page.getAttribute('html', 'data-theme');
      expect(theme).toBe('ocean');
    }
  });
});
