/**
 * Theme Switcher Omnipresence Test
 * Verifies theme switcher is visible on load bundle page and all major app pages/views
 */

import { test, expect } from '@playwright/test';

test.describe('Theme Switcher Omnipresence', () => {
  test('theme switcher is visible on load bundle page (before course loaded)', async ({ page }) => {
    // Navigate to Grove without loading a course
    await page.goto('/app/');
    
    // The theme selector should be visible immediately without loading a course
    const themeSelector = page.locator('#theme-selector');
    await expect(themeSelector).toBeVisible();
    
    // Should be functional - try changing theme
    await page.selectOption('#theme-selector', 'monokai');
    const theme = await page.getAttribute('html', 'data-theme');
    expect(theme).toBe('monokai');
  });

  test('theme switcher is visible on plan view (after course loaded)', async ({ page }) => {
    await page.goto('/app/?course=python-scripting-best-practices');
    await page.waitForTimeout(2000);
    
    // Click plan view
    await page.click('#nav-plan');
    
    // Theme selector should still be visible
    const themeSelector = page.locator('#theme-selector');
    await expect(themeSelector).toBeVisible();
  });

  test('theme switcher is visible on flashcards view', async ({ page }) => {
    await page.goto('/app/?course=python-scripting-best-practices');
    await page.waitForTimeout(2000);
    
    // Click flashcards view
    await page.click('#nav-cards');
    
    // Theme selector should still be visible
    const themeSelector = page.locator('#theme-selector');
    await expect(themeSelector).toBeVisible();
  });

  test('theme switcher is visible on progress view', async ({ page }) => {
    await page.goto('/app/?course=python-scripting-best-practices');
    await page.waitForTimeout(2000);
    
    // Click progress view
    await page.click('#nav-progress');
    
    // Theme selector should still be visible
    const themeSelector = page.locator('#theme-selector');
    await expect(themeSelector).toBeVisible();
  });

  test('theme switcher is visible when viewing a lesson', async ({ page }) => {
    await page.goto('/app/?course=python-scripting-best-practices');
    await page.waitForTimeout(2000);
    
    // Click on a module (find any button with "M0" prefix to expand it)
    const moduleButton = page.locator('button').filter({ hasText: /^M0\d:/ }).first();
    if (await moduleButton.isVisible()) {
      await moduleButton.click();
      await page.waitForTimeout(500);
    }
    
    // Click on first lesson in the list
    const firstLesson = page.locator('.lesson-item').first();
    if (await firstLesson.isVisible()) {
      await firstLesson.click();
    }
    
    // Theme selector should still be visible
    const themeSelector = page.locator('#theme-selector');
    await expect(themeSelector).toBeVisible();
  });

  test('theme switcher is visible during flashcard review session', async ({ page }) => {
    await page.goto('/app/?course=python-scripting-best-practices');
    await page.waitForTimeout(2000);
    
    // Navigate to flashcards and start a session
    await page.click('#nav-cards');
    
    // Look for a "Start review" or similar button
    const startButton = page.locator('button:has-text("Start review"), button:has-text("Review all"), button:has-text("Continue")').first();
    if (await startButton.isVisible()) {
      await startButton.click();
      
      // Theme selector should still be visible even during review
      const themeSelector = page.locator('#theme-selector');
      await expect(themeSelector).toBeVisible();
    }
  });

  test('theme switcher is visible in notes view', async ({ page }) => {
    await page.goto('/app/?course=python-scripting-best-practices');
    await page.waitForTimeout(2000);
    
    // Click notes view if it exists
    const notesNav = page.locator('#nav-notes');
    if (await notesNav.isVisible()) {
      await notesNav.click();
      
      // Theme selector should still be visible
      const themeSelector = page.locator('#theme-selector');
      await expect(themeSelector).toBeVisible();
    }
  });

  test('theme switcher is visible in glossary view', async ({ page }) => {
    await page.goto('/app/?course=python-scripting-best-practices');
    await page.waitForTimeout(2000);
    
    // Click glossary view if it exists
    const glossaryNav = page.locator('#nav-glossary');
    if (await glossaryNav.isVisible()) {
      await glossaryNav.click();
      
      // Theme selector should still be visible
      const themeSelector = page.locator('#theme-selector');
      await expect(themeSelector).toBeVisible();
    }
  });
});
