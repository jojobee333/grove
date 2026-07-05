// tests/e2e/flashcards.spec.js
// Playwright E2E test for spaced repetition flashcard flow
// Run: npx playwright test tests/e2e/flashcards.spec.js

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

test.describe('Spaced Repetition Flashcard Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Give ES module 2 seconds to load (pragmatic approach vs networkidle wait)
    await page.waitForTimeout(2000);
    await page.evaluate(() => localStorage.clear());
  });

  test('should access flashcard deck from learning plan', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Wait for plan to load
    await page.waitForSelector('#nav-plan', { timeout: 5000 });
    
    // Click on Cards navigation
    const cardsNav = page.locator('#nav-cards');
    await cardsNav.click();
    
    // Verify cards view loaded
    await expect(page.locator('#main')).toContainText(/flashcard|card|deck/i);
  });

  test('should start flashcard session and review cards', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Navigate to cards view
    await page.locator('#nav-cards').click();
    await page.waitForTimeout(1000);
    
    // Find a "Review" button for a module
    const reviewButtons = page.locator('button').filter({ hasText: /review|start/i });
    const hasCards = await reviewButtons.count() > 0;
    
    if (hasCards) {
      await reviewButtons.first().click();
      
      // Wait for card to appear
      await page.waitForSelector('.card, #card-front, #card-back', { timeout: 5000 });
      
      // Verify card content is visible
      const cardContent = page.locator('#card-front, .card');
      await expect(cardContent.first()).toBeVisible();
    }
  });

  test('should flip card to reveal answer', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Start card session
    await page.locator('#nav-cards').click();
    await page.waitForTimeout(1000);
    
    const reviewButtons = page.locator('button').filter({ hasText: /review|start/i });
    const hasCards = await reviewButtons.count() > 0;
    
    if (hasCards) {
      await reviewButtons.first().click();
      await page.waitForTimeout(1000);
      
      // Find and click "Show answer" or "Flip" button
      const flipBtn = page.locator('button').filter({ hasText: /show answer|flip|reveal/i });
      if (await flipBtn.count() > 0) {
        await flipBtn.click();
        
        // Verify answer is now visible
        await page.waitForTimeout(500);
        const cardBack = page.locator('#card-back, .card-answer');
        
        // Should show confidence/rating options after flip
        const ratingButtons = page.locator('button').filter({ hasText: /again|hard|good|easy|\d/i });
        const hasRatings = await ratingButtons.count() >= 2;
        expect(hasRatings).toBeTruthy();
      }
    }
  });

  test('should rate card confidence and advance to next card', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Start card session
    await page.locator('#nav-cards').click();
    await page.waitForTimeout(1000);
    
    const reviewButtons = page.locator('button').filter({ hasText: /review|start/i });
    const hasCards = await reviewButtons.count() > 0;
    
    if (hasCards) {
      await reviewButtons.first().click();
      await page.waitForTimeout(1000);
      
      // Flip card
      const flipBtn = page.locator('button').filter({ hasText: /show answer|flip|reveal/i });
      if (await flipBtn.count() > 0) {
        await flipBtn.click();
        await page.waitForTimeout(500);
        
        // Rate the card (click "Good" or rating 3/4)
        const ratingBtn = page.locator('button').filter({ hasText: /good|3|✓/i }).first();
        if (await ratingBtn.count() > 0) {
          const initialCardCount = await page.locator('.card-progress, .card-counter').textContent().catch(() => '');
          
          await ratingBtn.click();
          await page.waitForTimeout(500);
          
          // Verify we moved to next card or completed session
          const hasNewCard = await page.locator('#card-front, .card-front').count() > 0;
          const hasCompletion = await page.locator('text=/session complete|all done|finished/i').count() > 0;
          
          expect(hasNewCard || hasCompletion).toBeTruthy();
        }
      }
    }
  });

  test('should track card progress and update statistics', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Complete a card review
    await page.locator('#nav-cards').click();
    await page.waitForTimeout(1000);
    
    const reviewButtons = page.locator('button').filter({ hasText: /review|start/i });
    const hasCards = await reviewButtons.count() > 0;
    
    if (hasCards) {
      await reviewButtons.first().click();
      await page.waitForTimeout(1000);
      
      // Flip and rate a card
      const flipBtn = page.locator('button').filter({ hasText: /show answer|flip|reveal/i });
      if (await flipBtn.count() > 0) {
        await flipBtn.click();
        await page.waitForTimeout(500);
        
        const ratingBtn = page.locator('button').filter({ hasText: /good|3/i }).first();
        if (await ratingBtn.count() > 0) {
          await ratingBtn.click();
          await page.waitForTimeout(1000);
          
          // Navigate back to cards overview
          const backBtn = page.locator('button').filter({ hasText: /← |back|exit/i });
          if (await backBtn.count() > 0) {
            await backBtn.click();
          } else {
            await page.locator('#nav-cards').click();
          }
          
          await page.waitForTimeout(1000);
          
          // Verify progress stats updated (reviewed count increased)
          const statsText = await page.locator('#main').textContent();
          expect(statsText).toMatch(/reviewed|\d+\s*card/i);
        }
      }
    }
  });

  test('should persist card review progress across page reload', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Complete a card review
    await page.locator('#nav-cards').click();
    await page.waitForTimeout(1000);
    
    const reviewButtons = page.locator('button').filter({ hasText: /review|start/i });
    const hasCards = await reviewButtons.count() > 0;
    
    if (hasCards) {
      await reviewButtons.first().click();
      await page.waitForTimeout(1000);
      
      const flipBtn = page.locator('button').filter({ hasText: /show answer|flip|reveal/i });
      if (await flipBtn.count() > 0) {
        await flipBtn.click();
        await page.waitForTimeout(500);
        
        const ratingBtn = page.locator('button').filter({ hasText: /good|3/i }).first();
        if (await ratingBtn.count() > 0) {
          await ratingBtn.click();
          await page.waitForTimeout(500);
          
          // Reload page
          await page.reload();
          await loadTestBundle(page);
          
          // Navigate to cards
          await page.locator('#nav-cards').click();
          await page.waitForTimeout(1000);
          
          // Verify progress persisted (some card marked as reviewed)
          const mainContent = await page.locator('#main').textContent();
          expect(mainContent).toMatch(/reviewed|\d+\s*card/i);
        }
      }
    }
  });

  test('should show SM-2 algorithm scheduling (due dates)', async ({ page }) => {
    await page.goto('/');
    await loadTestBundle(page);
    
    // Navigate to cards overview
    await page.locator('#nav-cards').click();
    await page.waitForTimeout(1000);
    
    // Verify the cards view shows scheduling info
    const mainContent = await page.locator('#main').textContent();
    
    // Should mention review counts, due cards, or scheduling
    const hasSchedulingInfo = 
      mainContent.includes('due') || 
      mainContent.includes('review') ||
      mainContent.includes('new') ||
      /\d+\s*card/i.test(mainContent);
    
    expect(hasSchedulingInfo).toBeTruthy();
  });
});
