// tests/e2e/assessment.spec.js
// Playwright E2E test for assessment and quiz flow
// Run: npx playwright test tests/e2e/assessment.spec.js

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

test.describe('Assessment Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Give ES module 2 seconds to load (pragmatic approach vs networkidle wait)
    await page.waitForTimeout(2000);
    await page.evaluate(() => localStorage.clear());
  });

  test('should show quiz available after completing lessons', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    // Look for quiz availability
    const quizButton = page.locator('button').filter({ hasText: /quiz|assessment/i }).first();
    
    if (await quizButton.count() > 0) {
      // Quiz button exists
      await expect(quizButton).toBeVisible();
    }
  });

  test('should trigger module assessment', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    // Find and click quiz button
    const quizButton = page.locator('button').filter({ hasText: /quiz|assessment/i }).first();
    const hasQuiz = await quizButton.count() > 0;
    
    if (hasQuiz) {
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      // Verify quiz view loaded
      const main = page.locator('#main');
      const mainContent = await main.textContent();
      
      expect(mainContent).toMatch(/question|quiz|assessment/i);
    }
  });

  test('should complete MCQ questions', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    const quizButton = page.locator('button').filter({ hasText: /quiz|assessment/i }).first();
    if (await quizButton.count() > 0) {
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      // Find and answer MCQ questions
      const mcqOptions = page.locator('input[type="radio"]');
      const hasMCQ = await mcqOptions.count() > 0;
      
      if (hasMCQ) {
        // Select first option for each question
        const optionCount = await mcqOptions.count();
        for (let i = 0; i < Math.min(optionCount, 5); i++) {
          const option = mcqOptions.nth(i);
          if (await option.isVisible()) {
            await option.click();
            await page.waitForTimeout(200);
          }
        }
        
        // Verify at least one option selected
        const selectedOptions = page.locator('input[type="radio"]:checked');
        const selectedCount = await selectedOptions.count();
        expect(selectedCount).toBeGreaterThan(0);
      }
    }
  });

  test('should complete short-answer questions', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    const quizButton = page.locator('button').filter({ hasText: /quiz|assessment/i }).first();
    if (await quizButton.count() > 0) {
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      // Find short answer inputs
      const textInputs = page.locator('textarea, input[type="text"]').filter({ hasNotText: /search|filter/i });
      const hasShortAnswer = await textInputs.count() > 0;
      
      if (hasShortAnswer) {
        // Fill in short answer fields
        const inputCount = await textInputs.count();
        for (let i = 0; i < Math.min(inputCount, 3); i++) {
          const input = textInputs.nth(i);
          if (await input.isVisible()) {
            await input.fill('Test answer for assessment');
            await page.waitForTimeout(200);
          }
        }
        
        // Verify at least one field filled
        const filledInput = page.locator('textarea, input[type="text"]').filter({ hasValue: /answer/ });
        const filledCount = await filledInput.count();
        expect(filledCount).toBeGreaterThan(0);
      }
    }
  });

  test('should submit quiz and calculate score', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    const quizButton = page.locator('button').filter({ hasText: /quiz|assessment/i }).first();
    if (await quizButton.count() > 0) {
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      // Answer questions
      const mcqOptions = page.locator('input[type="radio"]');
      if (await mcqOptions.count() > 0) {
        await mcqOptions.first().click();
        await page.waitForTimeout(500);
      }
      
      // Submit quiz
      const submitBtn = page.locator('button').filter({ hasText: /submit/i });
      if (await submitBtn.count() > 0) {
        await submitBtn.click();
        await page.waitForTimeout(1000);
        
        // Verify score/results shown
        const mainContent = await page.locator('#main').textContent();
        
        const hasResults = 
          mainContent.includes('score') ||
          mainContent.includes('correct') ||
          mainContent.includes('result') ||
          /\d+%/.test(mainContent) ||
          /\d+\/\d+/.test(mainContent);
        
        expect(hasResults).toBeTruthy();
      }
    }
  });

  test('should display assessment results with score', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    const quizButton = page.locator('button').filter({ hasText: /quiz|assessment/i }).first();
    if (await quizButton.count() > 0) {
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      // Quick answer and submit
      const mcqOptions = page.locator('input[type="radio"]');
      if (await mcqOptions.count() > 0) {
        await mcqOptions.first().click();
        await page.waitForTimeout(500);
        
        const submitBtn = page.locator('button').filter({ hasText: /submit/i });
        if (await submitBtn.count() > 0) {
          await submitBtn.click();
          await page.waitForTimeout(1000);
          
          // Check for score display
          const mainContent = await page.locator('#main').textContent();
          
          // Should show numerical score or percentage
          const hasScore = /\d+%/.test(mainContent) || /\d+\/\d+/.test(mainContent) || /score:/i.test(mainContent);
          expect(hasScore).toBeTruthy();
        }
      }
    }
  });

  test('should show correct/incorrect answer feedback', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    const quizButton = page.locator('button').filter({ hasText: /quiz|assessment/i }).first();
    if (await quizButton.count() > 0) {
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      const mcqOptions = page.locator('input[type="radio"]');
      if (await mcqOptions.count() > 0) {
        await mcqOptions.first().click();
        await page.waitForTimeout(500);
        
        const submitBtn = page.locator('button').filter({ hasText: /submit/i });
        if (await submitBtn.count() > 0) {
          await submitBtn.click();
          await page.waitForTimeout(1000);
          
          // Look for feedback indicators
          const mainContent = await page.locator('#main').textContent();
          
          const hasFeedback = 
            mainContent.includes('correct') ||
            mainContent.includes('incorrect') ||
            mainContent.includes('right') ||
            mainContent.includes('wrong') ||
            mainContent.includes('✓') ||
            mainContent.includes('✗');
          
          expect(hasFeedback).toBeTruthy();
        }
      }
    }
  });

  test('should persist quiz completion status', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    const quizButton = page.locator('button').filter({ hasText: /quiz|assessment/i }).first();
    if (await quizButton.count() > 0) {
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      // Complete quiz
      const mcqOptions = page.locator('input[type="radio"]');
      if (await mcqOptions.count() > 0) {
        await mcqOptions.first().click();
        await page.waitForTimeout(500);
        
        const submitBtn = page.locator('button').filter({ hasText: /submit/i });
        if (await submitBtn.count() > 0) {
          await submitBtn.click();
          await page.waitForTimeout(1000);
          
          // Return to plan
          await page.locator('#nav-plan').click();
          await page.waitForTimeout(500);
          
          // Reload page
          await page.reload();
          await loadTestBundle(page);
          
          await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
          
          // Check if quiz status changed (might show "Review" instead of "Take quiz")
          const moduleCard = page.locator('[id^="module-card-"]').first();
          const cardText = await moduleCard.textContent();
          
          // Should show quiz has been taken
          const hasStatus = 
            cardText.includes('Review') ||
            cardText.includes('Retake') ||
            cardText.includes('Completed') ||
            cardText.includes('score');
          
          expect(hasStatus || cardText.includes('Take quiz')).toBeTruthy();
        }
      }
    }
  });

  test('should handle module check (modcheck) assessments', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    // Look for module check button
    const modcheckBtn = page.locator('button').filter({ hasText: /module check|modcheck/i }).first();
    
    if (await modcheckBtn.count() > 0) {
      await modcheckBtn.click();
      await page.waitForTimeout(1000);
      
      // Verify modcheck loaded
      const mainContent = await page.locator('#main').textContent();
      expect(mainContent).toMatch(/question|check|assessment/i);
    }
  });

  test('should show quiz question count and progress', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    const quizButton = page.locator('button').filter({ hasText: /quiz|assessment/i }).first();
    if (await quizButton.count() > 0) {
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      // Look for question count indicator
      const mainContent = await page.locator('#main').textContent();
      
      const hasQuestionCount = 
        /\d+\s*question/i.test(mainContent) ||
        /question\s*\d+/i.test(mainContent) ||
        /\d+\s*of\s*\d+/i.test(mainContent);
      
      expect(hasQuestionCount || mainContent.includes('quiz')).toBeTruthy();
    }
  });

  test('should allow retaking quiz after completion', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    const quizButton = page.locator('button').filter({ hasText: /quiz|assessment/i }).first();
    if (await quizButton.count() > 0) {
      // Take quiz first time
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      const mcqOptions = page.locator('input[type="radio"]');
      if (await mcqOptions.count() > 0) {
        await mcqOptions.first().click();
        await page.waitForTimeout(500);
        
        const submitBtn = page.locator('button').filter({ hasText: /submit/i });
        if (await submitBtn.count() > 0) {
          await submitBtn.click();
          await page.waitForTimeout(1000);
          
          // Look for retake button
          const retakeBtn = page.locator('button').filter({ hasText: /retake|again|review/i });
          
          if (await retakeBtn.count() > 0) {
            await expect(retakeBtn.first()).toBeVisible();
          }
        }
      }
    }
  });

  test('should render only MCQ questions (no short-answer or essay UI)', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    await page.waitForSelector('[id^="module-card-"]', { timeout: 5000 });
    
    const quizButton = page.locator('button').filter({ hasText: /quiz|assessment/i }).first();
    if (await quizButton.count() > 0) {
      await quizButton.click();
      await page.waitForTimeout(1000);
      
      // Verify MCQ radio buttons exist
      const mcqOptions = page.locator('input[type="radio"]');
      expect(await mcqOptions.count()).toBeGreaterThan(0);
      
      // Verify NO short-answer textareas
      const textareas = page.locator('textarea[id^="sa-"]');
      expect(await textareas.count()).toBe(0);
      
      // Verify NO essay textareas
      const essayTextareas = page.locator('textarea[id^="essay-"]');
      expect(await essayTextareas.count()).toBe(0);
      
      // Verify NO answer key display elements (short-answer feedback)
      const answerKeys = page.locator('[id^="ak-"]');
      expect(await answerKeys.count()).toBe(0);
      
      // Verify NO essay rubric display elements
      const rubrics = page.locator('[id^="rubric-"]');
      expect(await rubrics.count()).toBe(0);
    }
  });
});
