/**
 * Sidebar Resize and Scrollbar Styling Test
 * Verifies sidebar can be resized via drag handle and scrollbars match theme
 */

import { test, expect } from '@playwright/test';

test.describe('Sidebar Resize', () => {
  test('sidebar has a resize handle', async ({ page }) => {
    await page.goto('/app/index.html');
    
    const bundleData = {
      course: { slug: 'test-course', title: 'Test Course', modules: [] },
      lessons: {},
      cards: [],
      quizzes: {}
    };
    
    await page.evaluate((bundle) => {
      window.initFromBundle(bundle);
    }, bundleData);
    
    await page.waitForTimeout(500);
    
    // Resize handle should exist
    const resizeHandle = page.locator('#sidebar-resize-handle');
    await expect(resizeHandle).toBeVisible();
  });

  test('sidebar width can be changed by dragging handle', async ({ page }) => {
    await page.goto('/app/index.html');
    
    const bundleData = {
      course: { slug: 'test-course', title: 'Test Course', modules: [] },
      lessons: {},
      cards: [],
      quizzes: {}
    };
    
    await page.evaluate((bundle) => {
      window.initFromBundle(bundle);
    }, bundleData);
    
    await page.waitForTimeout(500);
    
    const sidebar = page.locator('#sidebar');
    const resizeHandle = page.locator('#sidebar-resize-handle');
    
    // Get initial width
    const initialWidth = await sidebar.evaluate(el => el.offsetWidth);
    
    // Drag handle to the right
    const handleBox = await resizeHandle.boundingBox();
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(handleBox.x + 100, handleBox.y + handleBox.height / 2);
    await page.mouse.up();
    
    await page.waitForTimeout(200);
    
    // Width should have increased
    const newWidth = await sidebar.evaluate(el => el.offsetWidth);
    expect(newWidth).toBeGreaterThan(initialWidth);
  });

  test('sidebar width persists across page reload', async ({ page }) => {
    await page.goto('/app/index.html');
    
    const bundleData = {
      course: { slug: 'test-course', title: 'Test Course', modules: [] },
      lessons: {},
      cards: [],
      quizzes: {}
    };
    
    await page.evaluate((bundle) => {
      window.initFromBundle(bundle);
    }, bundleData);
    
    await page.waitForTimeout(500);
    
    const sidebar = page.locator('#sidebar');
    const resizeHandle = page.locator('#sidebar-resize-handle');
    
    // Drag handle to resize
    const handleBox = await resizeHandle.boundingBox();
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(handleBox.x + 80, handleBox.y + handleBox.height / 2);
    await page.mouse.up();
    
    await page.waitForTimeout(200);
    
    const resizedWidth = await sidebar.evaluate(el => el.offsetWidth);
    
    // Reload page
    await page.reload();
    
    await page.evaluate((bundle) => {
      window.initFromBundle(bundle);
    }, bundleData);
    
    await page.waitForTimeout(500);
    
    // Width should be preserved
    const persistedWidth = await sidebar.evaluate(el => el.offsetWidth);
    expect(persistedWidth).toBe(resizedWidth);
  });
});

test.describe('Themed Scrollbars', () => {
  test('scrollbars use theme colors', async ({ page }) => {
    await page.goto('/app/index.html');
    
    const bundleData = {
      course: { slug: 'test-course', title: 'Test Course', modules: [] },
      lessons: {},
      cards: [],
      quizzes: {}
    };
    
    await page.evaluate((bundle) => {
      window.initFromBundle(bundle);
    }, bundleData);
    
    await page.waitForTimeout(500);
    
    // Check that scrollbar CSS custom properties are defined
    const scrollbarTrackColor = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--scrollbar-track');
    });
    
    const scrollbarThumbColor = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--scrollbar-thumb');
    });
    
    // Should have themed scrollbar colors defined
    expect(scrollbarTrackColor.trim()).not.toBe('');
    expect(scrollbarThumbColor.trim()).not.toBe('');
  });

  test('scrollbar styling changes with theme', async ({ page }) => {
    await page.goto('/app/index.html');
    
    const bundleData = {
      course: { slug: 'test-course', title: 'Test Course', modules: [] },
      lessons: {},
      cards: [],
      quizzes: {}
    };
    
    await page.evaluate((bundle) => {
      window.initFromBundle(bundle);
    }, bundleData);
    
    await page.waitForTimeout(500);
    
    // Get initial scrollbar thumb color
    const initialThumbColor = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--scrollbar-thumb');
    });
    
    // Switch theme
    await page.selectOption('#theme-selector', 'monokai');
    await page.waitForTimeout(300);
    
    // Get new scrollbar thumb color
    const newThumbColor = await page.evaluate(() => {
      return getComputedStyle(document.documentElement).getPropertyValue('--scrollbar-thumb');
    });
    
    // Scrollbar color should change with theme
    expect(newThumbColor).not.toBe(initialThumbColor);
  });
});
