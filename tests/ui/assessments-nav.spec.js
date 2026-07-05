/**
 * Assessments/Quizzes Sidebar Navigation Test
 * Verifies assessments/quizzes are accessible from sidebar navigation
 */

import { test, expect } from '@playwright/test';

test.describe('Assessments Sidebar Navigation', () => {
  test('assessments nav button exists in sidebar', async ({ page }) => {
    await page.goto('/app/index.html');
    
    // The nav button must exist (may be hidden until bundle loads)
    const navButton = page.locator('#nav-assessments');
    await expect(navButton).toHaveCount(1);
  });

  test('assessments nav button becomes visible after loading course', async ({ page }) => {
    await page.goto('/app/index.html');
    
    // Load a test bundle
    const bundleData = {
      course: {
        slug: 'test-course',
        title: 'Test Course',
        modules: [
          {
            id: 'M1',
            title: 'Module 1',
            has_assessment: true,
            lessons: []
          }
        ]
      },
      lessons: {},
      cards: [],
      quizzes: {
        'M1': {
          questions: [
            { id: 'Q1', prompt: 'Test question?', correct: 'A', choices: { A: 'Answer A', B: 'Answer B' } }
          ]
        }
      }
    };
    
    await page.evaluate((bundle) => {
      window.initFromBundle(bundle);
    }, bundleData);
    
    await page.waitForTimeout(500);
    
    // Nav button should now be visible
    const navButton = page.locator('#nav-assessments');
    await expect(navButton).toBeVisible();
  });

  test('clicking assessments nav shows assessments view', async ({ page }) => {
    await page.goto('/app/index.html');
    
    const bundleData = {
      course: {
        slug: 'test-course',
        title: 'Test Course',
        modules: [
          {
            id: 'M1',
            title: 'Module 1',
            has_assessment: true,
            lessons: []
          }
        ]
      },
      lessons: {},
      cards: [],
      quizzes: {
        'M1': {
          questions: [
            { id: 'Q1', prompt: 'Test question?', correct: 'A', choices: { A: 'Answer A', B: 'Answer B' } }
          ]
        }
      }
    };
    
    await page.evaluate((bundle) => {
      window.initFromBundle(bundle);
    }, bundleData);
    
    await page.waitForTimeout(500);
    
    // Click the assessments nav button
    await page.click('#nav-assessments');
    
    // Main content should show assessments view
    const heading = page.locator('#main h1');
    await expect(heading).toHaveText(/Assessments|Quizzes/i);
    
    // Should list the module assessment in the main content
    const moduleTitle = page.locator('#main h3:has-text("Module 1")');
    await expect(moduleTitle).toBeVisible();
  });
});
