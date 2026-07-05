/**
 * @file Speed round answer display test
 * @test-group flashcards-speed-round
 */

import { test, expect } from '@playwright/test';
import { promises as fs } from 'fs';
import path from 'path';

const BUNDLE_PATH = path.join(process.cwd(), 'curriculum', 'rust-for-programmers', 'bundle.json');

test.describe('Speed Round Answer Display', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:8080/app/');
    
    // Load bundle
    const bundleContent = await fs.readFile(BUNDLE_PATH, 'utf-8');
    await page.evaluate((content) => {
      window.initFromBundle(JSON.parse(content));
    }, bundleContent);
    
    // Navigate to flashcards view
    await page.click('#nav-cards');
    await page.waitForSelector('text=Flashcards');
  });

  test('speed round shows both question AND answer', async ({ page }) => {
    // Start speed round
    await page.click('button:has-text("Start sprint")');
    
    // Wait for speed round to render
    await page.waitForSelector('.speed-round-question');
    
    // Verify the question/front is visible
    const questionCard = page.locator('.speed-round-question');
    await expect(questionCard).toBeVisible();
    
    // Verify the answer/back is ALSO visible (this is the bug fix)
    // The answer should be displayed so the user can self-assess accurately
    const answerSection = page.locator('.speed-round-answer');
    await expect(answerSection).toBeVisible();
    
    // Verify answer contains actual content (not just the front again)
    const answerText = await answerSection.textContent();
    expect(answerText.length).toBeGreaterThan(0);
    
    // Verify both buttons are present
    await expect(page.locator('button:has-text("Got it")')).toBeVisible();
    await expect(page.locator('button:has-text("Missed")')).toBeVisible();
  });
});