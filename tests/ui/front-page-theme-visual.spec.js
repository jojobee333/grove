/**
 * Front Page Theme Visual Verification Test
 * Verifies theme switcher actually changes the visual appearance, not just attributes
 */

import { test, expect } from '@playwright/test';

test.describe('Front Page Theme Visual Changes', () => {
  test('theme switching changes actual CSS variables on front page', async ({ page }) => {
    await page.goto('/');
    
    // Get initial background color
    const initialBg = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    });
    
    // Switch to monokai (dark theme with specific colors)
    await page.selectOption('#theme-selector', 'monokai');
    
    // Wait for theme to apply
    await page.waitForTimeout(100);
    
    // Get background after theme change
    const monokaiHtmlTheme = await page.getAttribute('html', 'data-theme');
    expect(monokaiHtmlTheme).toBe('monokai');
    
    const monokaiBg = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    });
    
    // Monokai should use dark background (#272822)
    expect(monokaiBg).toBe('#272822');
    
    // Switch to light-plus
    await page.selectOption('#theme-selector', 'light-plus');
    await page.waitForTimeout(100);
    
    const lightBg = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    });
    
    // Light-plus should use light background (#ffffff)
    expect(lightBg).toBe('#ffffff');
    
    // Verify backgrounds are different
    expect(monokaiBg).not.toBe(lightBg);
  });

  test('theme changes apply to visible elements on front page', async ({ page }) => {
    await page.goto('/');
    
    // Get body background before theme change
    const bodyBeforeBg = await page.locator('body').evaluate(el => {
      return getComputedStyle(el).backgroundColor;
    });
    
    // Switch to ocean theme
    await page.selectOption('#theme-selector', 'ocean');
    await page.waitForTimeout(100);
    
    // Get body background after theme change
    const bodyAfterBg = await page.locator('body').evaluate(el => {
      return getComputedStyle(el).backgroundColor;
    });
    
    // The background should have changed
    expect(bodyAfterBg).not.toBe(bodyBeforeBg);
    
    // Ocean theme should have dark background (rgb values for #1a2332)
    expect(bodyAfterBg).toMatch(/rgb\(26,\s*35,\s*50\)/);
  });
});
