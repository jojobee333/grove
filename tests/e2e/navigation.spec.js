// tests/e2e/navigation.spec.js
// Playwright E2E test for plan navigation flow
// Run: npx playwright test tests/e2e/navigation.spec.js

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

test.describe('Plan Navigation Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Give ES module 2 seconds to load (pragmatic approach vs networkidle wait)
    await page.waitForTimeout(2000);
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test('should display adaptive learning plan homepage', async ({ page }) => {
    await loadTestBundle(page);
    
    // Verify plan is displayed by default
    const navPlan = page.locator('#nav-plan');
    await expect(navPlan).toHaveClass(/active/);
    
    // Verify module cards are displayed
    const moduleCards = page.locator('.module-card');
    const count = await moduleCards.count();
    expect(count).toBeGreaterThan(0);
    await expect(moduleCards.first()).toBeVisible();
  });

  test('should select module card and view module details', async ({ page }) => {
    await loadTestBundle(page);
    
    // Lesson lists are open by default on plan view
    // Verify lesson items are visible
    const lessonItems = page.locator('.lesson-item');
    await expect(lessonItems.first()).toBeVisible({ timeout: 5000 });
    
    // Verify we can see lesson details (title, time estimate)
    const firstLesson = lessonItems.first();
    const lessonText = await firstLesson.textContent();
    expect(lessonText).toBeTruthy();
    expect(lessonText.length).toBeGreaterThan(0);
  });

  test('should navigate between lessons within module', async ({ page }) => {
    await loadTestBundle(page);
    
    // Lesson list is open by default - just click first lesson
    const firstLesson = page.locator('.lesson-item').first();
    await expect(firstLesson).toBeVisible({ timeout: 5000 });
    const firstLessonText = await firstLesson.textContent();
    await firstLesson.click();
    
    // Verify lesson loaded
    await page.waitForSelector('#lesson-body', { timeout: 5000 });
    const lessonTitle = await page.locator('#main h1').textContent();
    
    // Check if Next button exists
    const nextBtn = page.locator('button').filter({ hasText: 'Next →' });
    if (await nextBtn.count() > 0) {
      await nextBtn.click();
      await page.waitForTimeout(500);
      
      // Verify we're on a different lesson
      const currentTitle = await page.locator('#main h1').textContent();
      expect(currentTitle).not.toBe(lessonTitle);
      
      // Navigate back using Previous
      const prevBtn = page.locator('button').filter({ hasText: /← / });
      if (await prevBtn.count() > 0) {
        await prevBtn.click();
        await page.waitForTimeout(500);
        
        // Should be back on first lesson
        const titleAfterBack = await page.locator('#main h1').textContent();
        expect(titleAfterBack).toBe(lessonTitle);
      }
    }
  });

  test('should return to plan from lesson view', async ({ page }) => {
    await loadTestBundle(page);
    
    // Navigate to first lesson (lesson list is already open)
    const firstLesson = page.locator('.lesson-item').first();
    await expect(firstLesson).toBeVisible({ timeout: 5000 });
    await firstLesson.click();
    
    // Wait for lesson to load
    await page.waitForSelector('#lesson-body', { timeout: 5000 });
    
    // Click "Plan" in navigation
    await page.locator('#nav-plan').click();
    await page.waitForTimeout(500);
    
    // Verify we're back on the plan
    await expect(page.locator('#nav-plan')).toHaveClass(/active/);
    
    // Module cards should be visible again
    const moduleCards = page.locator('.module-card');
    await expect(moduleCards.first()).toBeVisible({ timeout: 5000 });
  });

  test('should navigate using sidebar module links', async ({ page }) => {
    await loadTestBundle(page);
    
    await page.waitForSelector('#module-nav', { timeout: 5000 });
    
    // Find module nav items in sidebar
    const moduleNavItems = page.locator('#module-nav button.nav-item');
    const moduleCount = await moduleNavItems.count();
    
    if (moduleCount > 0) {
      // Click first module in sidebar
      const firstModule = moduleNavItems.first();
      const firstModuleText = await firstModule.textContent();
      await firstModule.click();
      
      // Verify module view loaded
      await page.waitForTimeout(500);
      const mainContent = await page.locator('#main').textContent();
      
      // Should show module title or lessons
      expect(mainContent).toMatch(/lesson|L\d+/i);
      
      // Verify sidebar item is active
      await expect(firstModule).toHaveClass(/active/);
    }
  });

  test('should persist navigation state across reload', async ({ page }) => {
    await loadTestBundle(page);
    
    // Navigate to first lesson (lesson list is already open)
    const firstLesson = page.locator('.lesson-item').first();
    await expect(firstLesson).toBeVisible({ timeout: 5000 });
    await firstLesson.click();
    
    await page.waitForSelector('#lesson-body', { timeout: 5000 });
    const lessonTitle = await page.locator('#main h1').textContent();
    
    // Mark complete to save state
    const markCompleteBtn = page.locator('button').filter({ hasText: 'Mark complete' });
    if (await markCompleteBtn.count() > 0) {
      await markCompleteBtn.click();
      await page.waitForTimeout(500);
    }
    
    // Reload page
    await page.reload();
    await loadTestBundle(page);
    
    // Navigate back to same lesson
    await page.waitForSelector('.module-card', { timeout: 5000 });
    await page.locator('.module-card').first().click();
    await page.waitForTimeout(300);
    const lessonAfterReload = page.locator('.lesson-item').first();
    await lessonAfterReload.click();
    
    await page.waitForTimeout(500);
    
    // Should show completion badge if we marked it complete
    const completionBadge = page.locator('.badge-green').filter({ hasText: 'Completed' });
    if (await markCompleteBtn.count() > 0) {
      await expect(completionBadge).toBeVisible();
    }
  });

  test('should show module progress indicators', async ({ page }) => {
    await loadTestBundle(page);
    
    // Verify sidebar shows progress dots
    const progressDots = page.locator('#module-nav .nav-dot');
    await expect(progressDots.first()).toBeVisible();
    
    // Navigate to first lesson (lesson list already open)
    const firstLesson = page.locator('.lesson-item').first();
    await firstLesson.click();
    await page.waitForSelector('#lesson-body', { timeout: 5000 });
    
    const markCompleteBtn = page.locator('button').filter({ hasText: 'Mark complete' });
    if (await markCompleteBtn.count() > 0) {
      await markCompleteBtn.click();
      await page.waitForTimeout(500);
      
      // Return to plan
      await page.locator('#nav-plan').click();
      await page.waitForTimeout(500);
      
      // Verify progress dot changed (should have 'current' or 'done' class)
      const progressDotsAfter = page.locator('#module-nav .nav-dot');
      const firstDot = progressDotsAfter.first();
      const dotClass = await firstDot.getAttribute('class');
      
      expect(dotClass).toMatch(/current|done/);
    }
  });

  test('should navigate to different views (cards, notes, etc)', async ({ page }) => {
    await loadTestBundle(page);
    
    // Test navigation to different views
    const views = [
      { nav: '#nav-cards', name: 'Cards' },
      { nav: '#nav-notes', name: 'Notes' },
      { nav: '#nav-progress', name: 'Progress' },
    ];
    
    for (const view of views) {
      const navItem = page.locator(view.nav);
      if (await navItem.count() > 0) {
        await navItem.click();
        await page.waitForTimeout(500);
        
        // Verify nav item is active
        await expect(navItem).toHaveClass(/active/);
        
        // Verify some content loaded
        await expect(page.locator('#main')).toBeVisible();
      }
    }
    
    // Return to plan
    await page.locator('#nav-plan').click();
    await expect(page.locator('#nav-plan')).toHaveClass(/active/);
  });

  test('should show learning path recommendations', async ({ page }) => {
    await loadTestBundle(page);
    
    // Check if "Next steps" or recommended lessons are shown
    const mainContent = await page.locator('#main').textContent();
    
    const hasRecommendations = 
      mainContent.includes('Next') ||
      mainContent.includes('Recommended') ||
      mainContent.includes('Start here') ||
      /continue|resume/i.test(mainContent);
    
    expect(hasRecommendations).toBeTruthy();
  });
});
