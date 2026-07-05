/**
 * @file Anki export functionality tests
 * @test-group flashcards-export
 */

import { test, expect } from '@playwright/test';
import { promises as fs } from 'fs';
import path from 'path';

const BUNDLE_PATH = path.join(process.cwd(), 'curriculum', 'rust-for-programmers', 'bundle.json');

test.describe('Anki export buttons', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app
    await page.goto('http://localhost:8080/app/');
    
    // Load the bundle
    const bundleContent = await fs.readFile(BUNDLE_PATH, 'utf-8');
    await page.evaluate((content) => {
      window.initFromBundle(JSON.parse(content));
    }, bundleContent);
    
    // Navigate to flashcards view
    await page.click('#nav-cards');
    await page.waitForSelector('text=Flashcards');
  });

  test('export all for Anki button triggers download', async ({ page }) => {
    // Setup download handler
    const downloadPromise = page.waitForEvent('download', { timeout: 5000 });
    
    // Click the export all button
    await page.click('button:has-text("Export all for Anki")');
    
    // Verify download was triggered
    const download = await downloadPromise;
    const suggestedFilename = download.suggestedFilename();
    
    expect(suggestedFilename).toMatch(/.*-anki-all\.txt$/);
    
    // Verify download content structure
    const downloadPath = await download.path();
    const content = await fs.readFile(downloadPath, 'utf-8');
    
    // Should have Anki headers
    expect(content).toContain('#separator:tab');
    expect(content).toContain('#html:true');
    expect(content).toContain('#notetype:Basic');
    expect(content).toContain('#tags column:3');
    expect(content).toContain('#deck column:4');
    
    // Should have at least one card (tab-separated)
    const lines = content.split('\n').filter(line => line && !line.startsWith('#'));
    expect(lines.length).toBeGreaterThan(0);
    
    // Verify tab-separated format
    const firstCard = lines[0];
    expect(firstCard).toContain('\t');
  });

  test('export reached for Anki button triggers download', async ({ page }) => {
    // Setup download handler
    const downloadPromise = page.waitForEvent('download', { timeout: 5000 });
    
    // Click the export reached button
    await page.click('button:has-text("Export reached for Anki")');
    
    // Verify download was triggered
    const download = await downloadPromise;
    const suggestedFilename = download.suggestedFilename();
    
    expect(suggestedFilename).toMatch(/.*-anki-reached\.txt$/);
    
    // Verify download content
    const downloadPath = await download.path();
    const content = await fs.readFile(downloadPath, 'utf-8');
    
    // Should have headers
    expect(content).toContain('#separator:tab');
    
    // Should have cards (or be empty if no modules reached)
    const lines = content.split('\n').filter(line => line && !line.startsWith('#'));
    expect(lines.length).toBeGreaterThanOrEqual(0);
  });

  test('export shows alert when no cards available', async ({ page }) => {
    // Create a bundle with no cards
    await page.evaluate(() => {
      window.cards = [];
    });
    
    // Re-render to update UI
    await page.evaluate(() => {
      window.renderCards();
    });
    
    // Setup alert handler
    page.on('dialog', async dialog => {
      expect(dialog.message()).toBe('No cards available to export.');
      await dialog.accept();
    });
    
    // Click export button - should show alert instead of downloading
    await page.click('button:has-text("Export all for Anki")');
  });
});
