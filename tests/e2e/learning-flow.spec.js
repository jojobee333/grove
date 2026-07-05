// tests/e2e/learning-flow.spec.js
// Playwright E2E test for the core learning flow
// Run: npx playwright test tests/e2e/learning-flow.spec.js

import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';
import { join } from 'path';

// Helper to load a test bundle
async function loadTestBundle(page, slug = 'python-scripting-best-practices') {
  const bundlePath = join(process.cwd(), 'curriculum', slug, 'bundle.json');
  const bundleContent = readFileSync(bundlePath, 'utf-8');
  const bundleData = JSON.parse(bundleContent);
  
  // Wait for app.js module to load and expose initFromBundle on window
  await page.waitForFunction(() => typeof window.initFromBundle === 'function', { timeout: 15000 });
  
  // Directly call initFromBundle to load the course
  await page.evaluate((bundle) => {
    window.initFromBundle(bundle);
  }, bundleData);
  
  // Wait for the plan view to render (module cards prove course loaded)
  await page.waitForSelector('.module-card', { timeout: 10000 });
}

test.describe('Core Learning Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.goto('/');
    // Give ES module 2 seconds to load (pragmatic approach vs networkidle wait)
    await page.waitForTimeout(2000);
    await page.evaluate(() => localStorage.clear());
  });

  test('should load course from curriculum and show learning plan', async ({ page }) => {
    await page.goto('/');
    
    // Load test bundle
    await loadTestBundle(page);
    
    // Verify course loaded
    await expect(page.locator('h1')).toContainText('Python', { timeout: 5000 });
    
    // Verify learning plan is shown
    await expect(page.locator('#main')).toContainText('modules');
    
    // Verify module cards are displayed
    const moduleCards = page.locator('[id^="module-card-"]');
    await expect(moduleCards.first()).toBeVisible();
  });

  test('should navigate to lesson from module card', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Wait for plan to render
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    // Find first lesson button in first module
    const firstLessonBtn = page.locator('button').filter({ hasText: /^L\d+/ }).first();
    await firstLessonBtn.click();
    
    // Verify lesson view loaded
    await expect(page.locator('#lesson-body')).toBeVisible();
    await expect(page.locator('h1')).toBeVisible();
  });

  test('should mark lesson as complete and persist progress', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Navigate to first lesson
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    const firstLessonBtn = page.locator('button').filter({ hasText: /^L\d+/ }).first();
    const lessonTitle = await firstLessonBtn.textContent();
    await firstLessonBtn.click();
    
    // Wait for lesson content
    await page.waitForSelector('#lesson-body', { timeout: 5000 });
    
    // Click "Mark complete" button
    const markCompleteBtn = page.locator('button', { hasText: 'Mark complete' });
    await markCompleteBtn.click();
    
    // Verify completion badge appears
    await expect(page.locator('.badge-green').filter({ hasText: 'Completed' })).toBeVisible();
    
    // Navigate back to plan
    await page.locator('#nav-plan').click();
    
    // Verify progress updated in UI
    const progressBar = page.locator('#progress-fill');
    const width = await progressBar.getAttribute('style');
    expect(width).toContain('width:');
    expect(width).not.toContain('width: 0%');
    
    // Reload page and verify progress persisted
    await page.reload();
    await loadTestBundle(page);
    await page.locator('#nav-plan').click();
    
    // Progress should still be visible
    const progressBarAfterReload = page.locator('#progress-fill');
    const widthAfterReload = await progressBarAfterReload.getAttribute('style');
    expect(widthAfterReload).toContain('width:');
    expect(widthAfterReload).not.toContain('width: 0%');
  });

  test('should complete quiz and show results', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Complete first lesson to unlock quiz
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    // Find module card with quiz
    const moduleCard = page.locator('[id^="module-card-"]').first();
    
    // Check if "Take quiz" button exists
    const quizButton = moduleCard.locator('button').filter({ hasText: 'Take quiz' });
    const hasQuiz = await quizButton.count() > 0;
    
    if (hasQuiz) {
      await quizButton.click();
      
      // Wait for quiz to load
      await page.waitForSelector('.quiz-question, .card', { timeout: 5000 });
      
      // Answer first question (select first option if MCQ)
      const firstOption = page.locator('input[type="radio"]').first();
      if (await firstOption.count() > 0) {
        await firstOption.click();
        
        // Submit quiz
        const submitBtn = page.locator('button').filter({ hasText: 'Submit' });
        await submitBtn.click();
        
        // Verify results shown
        await expect(page.locator('#main')).toContainText(/score|result|correct/i);
      }
    }
  });

  test('should navigate between lessons using prev/next buttons', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Navigate to first lesson
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    const firstLessonBtn = page.locator('button').filter({ hasText: /^L\d+/ }).first();
    await firstLessonBtn.click();
    
    // Wait for lesson
    await page.waitForSelector('#lesson-body', { timeout: 5000 });
    const firstLessonTitle = await page.locator('h1').textContent();
    
    // Click "Next" if available
    const nextBtn = page.locator('button').filter({ hasText: 'Next →' });
    if (await nextBtn.count() > 0) {
      await nextBtn.click();
      
      // Verify we're on a different lesson
      await page.waitForTimeout(500); // Wait for transition
      const secondLessonTitle = await page.locator('h1').textContent();
      expect(secondLessonTitle).not.toBe(firstLessonTitle);
      
      // Click "Previous" to go back
      const prevBtn = page.locator('button').filter({ hasText: /← / });
      if (await prevBtn.count() > 0) {
        await prevBtn.click();
        
        // Verify we're back on first lesson
        await page.waitForTimeout(500);
        const backToFirstTitle = await page.locator('h1').textContent();
        expect(backToFirstTitle).toBe(firstLessonTitle);
      }
    }
  });

  test('should show progress indicator in sidebar', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Verify progress indicator exists
    await expect(page.locator('#pct')).toBeVisible();
    await expect(page.locator('#progress-fill')).toBeVisible();
    
    // Initial progress should be 0%
    const initialProgress = await page.locator('#pct').textContent();
    expect(initialProgress).toContain('0%');
    
    // Complete a lesson
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    const firstLessonBtn = page.locator('button').filter({ hasText: /^L\d+/ }).first();
    await firstLessonBtn.click();
    await page.waitForSelector('#lesson-body', { timeout: 5000 });
    
    const markCompleteBtn = page.locator('button').filter({ hasText: 'Mark complete' });
    if (await markCompleteBtn.count() > 0) {
      await markCompleteBtn.click();
      
      // Verify progress increased
      const updatedProgress = await page.locator('#pct').textContent();
      expect(updatedProgress).not.toBe('0%');
    }
  });
});
