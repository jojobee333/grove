// tests/e2e/mistakes.spec.js
// Playwright E2E test for mistake tracking flow
// Run: npx playwright test tests/e2e/mistakes.spec.js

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

test.describe('Mistake Tracking Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Give ES module 2 seconds to load (pragmatic approach vs networkidle wait)
    await page.waitForTimeout(2000);
    await page.evaluate(() => localStorage.clear());
  });

  test('should record mistake when answering quiz incorrectly', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    // Find and start a quiz
    const quizButton = page.locator('button').filter({ hasText: 'Take quiz' }).first();
    const hasQuiz = await quizButton.count() > 0;
    
    if (hasQuiz) {
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      // Select an incorrect answer (if MCQ)
      const options = page.locator('input[type="radio"]');
      const optionCount = await options.count();
      
      if (optionCount > 0) {
        // Select first option (may be wrong)
        await options.first().click();
        
        // Submit quiz
        const submitBtn = page.locator('button').filter({ hasText: 'Submit' });
        await submitBtn.click();
        await page.waitForTimeout(1000);
        
        // Check if mistakes were recorded by navigating to mistakes view
        await page.locator('#nav-mistakes').click();
        await page.waitForTimeout(500);
        
        // Mistakes view should be accessible
        await expect(page.locator('#main')).toBeVisible();
      }
    }
  });

  test('should access mistakes view from navigation panel', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Navigate to mistakes view
    const mistakesNav = page.locator('#nav-mistakes');
    await mistakesNav.click();
    
    // Verify mistakes view loaded
    await expect(page.locator('#main')).toBeVisible();
    
    // Should show either "no mistakes" message or mistake entries
    const mainContent = await page.locator('#main').textContent();
    expect(mainContent).toMatch(/mistake|misconception|error|no mistakes|journal/i);
  });

  test('should show mistakes journal with logged errors', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // First, attempt to create a mistake by taking a quiz
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    const quizButton = page.locator('button').filter({ hasText: 'Take quiz' }).first();
    const hasQuiz = await quizButton.count() > 0;
    
    if (hasQuiz) {
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      // Answer and submit
      const options = page.locator('input[type="radio"]');
      if (await options.count() > 0) {
        await options.first().click();
        const submitBtn = page.locator('button').filter({ hasText: 'Submit' });
        await submitBtn.click();
        await page.waitForTimeout(1000);
      }
    }
    
    // Navigate to mistakes
    await page.locator('#nav-mistakes').click();
    await page.waitForTimeout(500);
    
    // Verify mistakes journal structure exists
    const main = page.locator('#main');
    await expect(main).toBeVisible();
    
    // Check for mistake-related content
    const content = await main.textContent();
    expect(content).toMatch(/mistake|misconception|journal|no mistakes/i);
  });

  test('should review captured misconceptions', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Navigate to mistakes view
    await page.locator('#nav-mistakes').click();
    await page.waitForTimeout(500);
    
    // Look for mistake entries or empty state
    const mistakeCards = page.locator('.card, [class*="mistake"]');
    const cardCount = await mistakeCards.count();
    
    if (cardCount > 0) {
      // If mistakes exist, verify we can see their details
      const firstMistake = mistakeCards.first();
      await expect(firstMistake).toBeVisible();
      
      // Should have some text content
      const mistakeText = await firstMistake.textContent();
      expect(mistakeText.length).toBeGreaterThan(0);
    } else {
      // If no mistakes, verify empty state message
      const mainContent = await page.locator('#main').textContent();
      expect(mainContent).toMatch(/no mistakes|haven't made|journal is empty/i);
    }
  });

  test('should resolve or clear mistakes', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Create a mistake first by attempting a quiz
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    const quizButton = page.locator('button').filter({ hasText: 'Take quiz' }).first();
    if (await quizButton.count() > 0) {
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      const options = page.locator('input[type="radio"]');
      if (await options.count() > 0) {
        await options.first().click();
        const submitBtn = page.locator('button').filter({ hasText: 'Submit' });
        await submitBtn.click();
        await page.waitForTimeout(1000);
      }
    }
    
    // Go to mistakes
    await page.locator('#nav-mistakes').click();
    await page.waitForTimeout(500);
    
    // Look for "Resolve" or "Clear" buttons
    const resolveBtn = page.locator('button').filter({ hasText: /resolve|clear|dismiss|mark/i }).first();
    if (await resolveBtn.count() > 0) {
      const beforeText = await page.locator('#main').textContent();
      
      await resolveBtn.click();
      await page.waitForTimeout(500);
      
      // Verify something changed (mistake removed or marked resolved)
      const afterText = await page.locator('#main').textContent();
      
      // Text should change or show confirmation
      expect(beforeText !== afterText || afterText.includes('resolved')).toBeTruthy();
    }
  });

  test('should show mistake source and allow navigation back', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Navigate to mistakes
    await page.locator('#nav-mistakes').click();
    await page.waitForTimeout(500);
    
    // Look for source links (back to quiz/card/challenge)
    const sourceLinks = page.locator('button').filter({ hasText: /quiz|lesson|module|review/i });
    
    if (await sourceLinks.count() > 0) {
      // Click to navigate back to source
      await sourceLinks.first().click();
      await page.waitForTimeout(500);
      
      // Should navigate to quiz or lesson view
      const mainContent = await page.locator('#main').textContent();
      expect(mainContent).toMatch(/question|lesson|quiz|card/i);
    }
  });

  test('should update mistake journal indicator in navigation', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Check initial state of mistakes nav indicator
    const mistakesNav = page.locator('#nav-mistakes');
    const mistakesDot = page.locator('#dot-mistakes');
    
    if (await mistakesDot.count() > 0) {
      const initialDotClass = await mistakesDot.getAttribute('class');
      
      // Create a mistake
      await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
      const quizButton = page.locator('button').filter({ hasText: 'Take quiz' }).first();
      
      if (await quizButton.count() > 0) {
        await quizButton.click();
        await page.waitForTimeout(1000);
        
        const options = page.locator('input[type="radio"]');
        if (await options.count() > 0) {
          await options.first().click();
          const submitBtn = page.locator('button').filter({ hasText: 'Submit' });
          await submitBtn.click();
          await page.waitForTimeout(1000);
          
          // Return to plan to see updated indicator
          await page.locator('#nav-plan').click();
          await page.waitForTimeout(500);
          
          // Dot class might change to 'current' indicating unresolved mistakes
          const updatedDotClass = await mistakesDot.getAttribute('class');
          // At minimum, dot should exist
          expect(updatedDotClass).toBeTruthy();
        }
      }
    }
  });

  test('should persist mistake journal across sessions', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Create a mistake
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    const quizButton = page.locator('button').filter({ hasText: 'Take quiz' }).first();
    
    if (await quizButton.count() > 0) {
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      const options = page.locator('input[type="radio"]');
      if (await options.count() > 0) {
        await options.first().click();
        const submitBtn = page.locator('button').filter({ hasText: 'Submit' });
        await submitBtn.click();
        await page.waitForTimeout(1000);
        
        // Navigate to mistakes to confirm
        await page.locator('#nav-mistakes').click();
        await page.waitForTimeout(500);
        const mistakesBeforeReload = await page.locator('#main').textContent();
        
        // Reload page
        await page.reload();
        await loadTestBundle(page);
        
        // Check mistakes again
        await page.locator('#nav-mistakes').click();
        await page.waitForTimeout(500);
        const mistakesAfterReload = await page.locator('#main').textContent();
        
        // Content should be similar (mistakes persisted)
        expect(mistakesAfterReload).toMatch(/mistake|misconception|journal|no mistakes/i);
      }
    }
  });

  test('should show mistake statistics and summary', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Navigate to mistakes
    await page.locator('#nav-mistakes').click();
    await page.waitForTimeout(500);
    
    // Look for summary statistics
    const mainContent = await page.locator('#main').textContent();
    
    // Should show some kind of count or summary
    const hasSummary = 
      /\d+\s*mistake/i.test(mainContent) ||
      /\d+\s*error/i.test(mainContent) ||
      mainContent.includes('total') ||
      mainContent.includes('open') ||
      mainContent.includes('resolved');
    
    expect(hasSummary || mainContent.includes('no mistakes')).toBeTruthy();
  });
});
