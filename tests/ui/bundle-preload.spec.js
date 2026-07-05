import { test, expect } from '@playwright/test';

test.describe('Bundle autoload from URL', () => {
  test('course loads when URL has course parameter', async ({ page }) => {
    // Capture ALL console logs
    page.on('console', msg => console.log(`BROWSER [${msg.type()}]:`, msg.text()));
    page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
    
    // Navigate with course parameter to the APP page (not index)
    await page.goto('http://localhost:8080/app/?course=design-patterns-under-pressure-low-level-system-design');
    
    // Wait a bit for autoLoad to trigger
    await page.waitForTimeout(2000);
    
    // Debug: check what's visible
    const bundleBadgeVisible = await page.locator('#bundle-badge').isVisible();
    const loadPromptVisible = await page.locator('#load-prompt').isVisible();
    const courseMetaVisible = await page.locator('#course-meta').isVisible();
    
    console.log('Debug state:');
    console.log('- bundle-badge visible:', bundleBadgeVisible);
    console.log('- load-prompt visible:', loadPromptVisible);
    console.log('- course-meta visible:', courseMetaVisible);
    
    // Wait for course to load (bundle-badge becomes visible)
    await expect(page.locator('#bundle-badge')).toBeVisible({ timeout: 5000 });
    
    // Verify we're not showing the load prompt
    await expect(page.locator('#load-prompt')).toBeHidden();
    
    // Verify course meta is visible
    await expect(page.locator('#course-meta')).toBeVisible();
  });
});
