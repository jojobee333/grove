import { test, expect } from '@playwright/test';
import { mojibakeBundle } from '../fixtures/mojibake-bundle.js';

test.describe('Flashcard Mojibake Repair', () => {
  test('should repair mojibake in cards when loaded from bundle', async ({ page }) => {
    // Navigate to the app
    await page.goto('http://localhost:8080/app/');

    // Wait for initFromBundle to be available
    await page.waitForFunction(() => typeof window.initFromBundle === 'function', { timeout: 10000 });

    // Verify mojibake exists in fixture before repair
    expect(mojibakeBundle.cards[0].front).toContain('emâ€"dash');
    expect(mojibakeBundle.cards[0].back).toContain('emphasisâ€"');

    // Inject the bundle and initialize the app
    const globalCards = await page.evaluate((bundle) => {
      window.initFromBundle(bundle);
      // Return the cards array to verify repair happened
      return window.getGlobalState?.().cards || 
             // Fallback: check the injected state directly
             (window.cards || []);
    }, mojibakeBundle);

    // Verify cards were loaded and mojibake was repaired
    // The globalCards may not be directly accessible, so check via UI
    await page.waitForSelector('#nav-cards');
    await page.click('#nav-cards');

    // Wait for the flashcards view to render
    await page.waitForSelector('.module-grid', { timeout: 5000 });

    // Check the first module card link and click it
    const firstModuleCard = page.locator('button:has-text("Pressure-First Foundations")').first();
    await firstModuleCard.click();

    // Wait for and click the "Review 1 due" button
    await page.waitForSelector('text=Review 1 due', { timeout: 5000 });
    await page.click('text=Review 1 due');

    // Check the card front for corrected text (em—dash should not have mojibake)
    const cardFront = page.locator('.card-face-front');
    await expect(cardFront).toContainText('What is an em—dash?');
    
    // Verify the original mojibake is NOT present
    const cardFrontText = await cardFront.textContent();
    expect(cardFrontText).not.toContain('â€');

    // Flip the card
    await page.click('button:has-text("Flip")');

    // Check the card back for corrected text
    const cardBack = page.locator('.card-face-back');
    await expect(cardBack).toContainText('A long dash used for emphasis—');
    
    // Verify the original mojibake is NOT present in back
    const cardBackText = await cardBack.textContent();
    expect(cardBackText).not.toContain('â€');
  });

  test('should display corrected characters on flashcards', async ({ page }) => {
    await page.goto('http://localhost:8080/app/');

    // Wait for initFromBundle to be available
    await page.waitForFunction(() => typeof window.initFromBundle === 'function', { timeout: 10000 });

    // Inject the bundle data and initialize the app
    await page.evaluate((bundle) => {
      window.initFromBundle(bundle);
    }, mojibakeBundle);

    // Navigate to flashcards
    await page.click('#nav-cards');
    await page.waitForSelector('.module-grid', { timeout: 5000 });

    // Start a card session for a module with problematic characters
    const firstModuleCard = page.locator('button:has-text("Pressure-First Foundations")').first();
    await firstModuleCard.click();
    
    await page.waitForSelector('text=Review 1 due', { timeout: 5000 });
    await page.click('text=Review 1 due');

    // Check the card front for corrected text
    const cardFront = page.locator('.card-face-front');
    await expect(cardFront).toContainText('What is an em—dash?');

    // Flip the card
    await page.click('button:has-text("Flip")');

    // Check the card back
    const cardBack = page.locator('.card-face-back');
    await expect(cardBack).toContainText('A long dash used for emphasis—like this.');
  });
});
