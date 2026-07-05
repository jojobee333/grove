/**
 * Theme Switching UI Tests
 * Tests for theme selector dropdown and visual theme switching
 */

import { test, expect } from '@playwright/test';

test.describe('Theme Switching', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/app/?course=python-scripting-best-practices');
    await page.waitForTimeout(2000); // Wait for ES module to load
  });

  test('theme selector shows all 6 supported themes', async ({ page }) => {
    const selector = page.locator('#theme-selector');
    await expect(selector).toBeVisible();
    
    // Should have 6 options (Dark+, Light+, Solarized Dark, Monokai, Forest, Ocean)
    const options = await selector.locator('option').count();
    expect(options).toBeGreaterThanOrEqual(6);
    
    // Verify each theme option exists
    await expect(selector.locator('option[value="dark-plus"]')).toBeAttached();
    await expect(selector.locator('option[value="light-plus"]')).toBeAttached();
    await expect(selector.locator('option[value="solarized-dark"]')).toBeAttached();
    await expect(selector.locator('option[value="monokai"]')).toBeAttached();
    await expect(selector.locator('option[value="forest"]')).toBeAttached();
    await expect(selector.locator('option[value="ocean"]')).toBeAttached();
  });

  test('selecting Solarized Dark theme changes UI appearance', async ({ page }) => {
    await page.selectOption('#theme-selector', 'solarized-dark');
    
    // Verify data-theme attribute is set
    const theme = await page.getAttribute('html', 'data-theme');
    expect(theme).toBe('solarized-dark');
    
    // Verify background color changed (Solarized Dark has distinct colors)
    const bgColor = await page.locator('.sidebar').evaluate(el => 
      getComputedStyle(el).backgroundColor
    );
    expect(bgColor).not.toBe('rgb(37, 37, 38)'); // Not Dark+ color
  });

  test('selecting Monokai theme changes UI appearance', async ({ page }) => {
    await page.selectOption('#theme-selector', 'monokai');
    
    const theme = await page.getAttribute('html', 'data-theme');
    expect(theme).toBe('monokai');
  });

  test('selecting Forest theme changes UI appearance', async ({ page }) => {
    await page.selectOption('#theme-selector', 'forest');
    
    const theme = await page.getAttribute('html', 'data-theme');
    expect(theme).toBe('forest');
  });

  test('selecting Ocean theme changes UI appearance', async ({ page }) => {
    await page.selectOption('#theme-selector', 'ocean');
    
    const theme = await page.getAttribute('html', 'data-theme');
    expect(theme).toBe('ocean');
  });

  test('theme choice persists across page reload', async ({ page }) => {
    // Set theme to Monokai
    await page.selectOption('#theme-selector', 'monokai');
    
    // Reload page
    await page.reload();
    await page.waitForTimeout(2000);
    
    // Verify theme is still Monokai
    const theme = await page.getAttribute('html', 'data-theme');
    expect(theme).toBe('monokai');
    
    const selectedValue = await page.locator('#theme-selector').inputValue();
    expect(selectedValue).toBe('monokai');
  });

  test('theme selector has sleek styling', async ({ page }) => {
    const selector = page.locator('#theme-selector');
    
    // Verify cursor is pointer (clickable affordance)
    const cursor = await selector.evaluate(el => getComputedStyle(el).cursor);
    expect(cursor).toBe('pointer');
    
    // Verify border radius exists (sleeker appearance)
    const borderRadius = await selector.evaluate(el => getComputedStyle(el).borderRadius);
    expect(borderRadius).not.toBe('0px');
  });
});
