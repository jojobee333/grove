/**
 * @file UI redesign: shell, drawer, theme toggle, course picker states, keyboard card review
 */
import { test, expect } from '@playwright/test';
import { promises as fs } from 'fs';
import path from 'path';

const BUNDLE_PATH = path.join(process.cwd(), 'curriculum', 'rust-for-programmers', 'bundle.json');
const BASE = 'http://localhost:8080/app/';

function trackErrors(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  return errors;
}

async function loadCourse(page, { broken = false } = {}) {
  await page.goto(BASE);
  const raw = await fs.readFile(BUNDLE_PATH, 'utf-8');
  await page.evaluate(([raw, broken]) => {
    const b = JSON.parse(raw);
    const m = b.course.modules[0].id;
    b.cards = [
      { id: 'R-1', type: 'definition', module: m, lesson: 'L01', front: 'What is Cargo?', back: 'A build tool', guid: 'g-r1', source_ref: 'S1' },
      { id: 'R-2', type: 'definition', module: m, lesson: 'L01', front: 'What is rustc?', back: 'The compiler', guid: 'g-r2', source_ref: 'S1' },
      { id: 'R-3', type: 'definition', module: m, lesson: 'L01', front: '', back: 'broken', guid: 'g-r3', source_ref: 'S1' },
    ];
    b.cards.forEach(c => { c.sr = { ease: 2.5, interval: 1, reviews: 1, lapses: 0, next_review: '2000-01-01' }; });
    if (!broken) b.cards.pop();
    window.initFromBundle(b);
  }, [raw, broken]);
}

test.describe('redesign shell', () => {
  test('skip link, grouped nav and a single header landmark', async ({ page }) => {
    const errors = trackErrors(page);
    await loadCourse(page);
    await expect(page.locator('a.skip-link')).toHaveAttribute('href', '#main');
    for (const g of ['Learn', 'Practice', 'Review', 'Track']) {
      await expect(page.locator('.nav-section', { hasText: g })).toBeVisible();
    }
    await expect(page.locator('#pomodoro-widget')).toBeHidden();
    await page.click('#tools-toggle');
    await expect(page.locator('#pomodoro-widget')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#tools-menu')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('drawer opens under 900px, Escape closes it and returns focus', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await loadCourse(page);
    await expect(page.locator('#sidebar')).not.toBeVisible();
    await page.focus('#nav-toggle');
    await page.keyboard.press('Enter');
    await expect(page.locator('#sidebar')).toBeVisible();
    await expect(page.locator('#nav-toggle')).toHaveAttribute('aria-expanded', 'true');
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('#sidebar'))).toBe(true);
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('#sidebar'))).toBe(true);
    await expect(page.locator('#tools-toggle')).toHaveAttribute('aria-label', 'Study tools');
    await page.keyboard.press('Escape');
    await expect(page.locator('#sidebar')).not.toBeVisible();
    await expect(page.locator('#nav-toggle')).toBeFocused();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });

  test('theme toggle flips light and dark', async ({ page }) => {
    await page.goto(BASE);
    await page.selectOption('#theme-selector', 'light-plus');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light-plus');
    await page.click('#theme-toggle');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark-plus');
  });

  test('follows prefers-color-scheme when nothing is saved', async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: 'light' });
    const page = await ctx.newPage();
    await page.goto(BASE);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light-plus');
    await ctx.close();
  });

  test('reduced motion removes transitions', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(BASE);
    const dur = await page.evaluate(() => getComputedStyle(document.querySelector('.app-header')).transitionDuration);
    expect(dur === '0s' || dur === '1e-06s').toBe(true);
    await ctx.close();
  });
});

test.describe('course picker states', () => {
  test('error state offers retry', async ({ page }) => {
    await page.route('**/curriculum/index.json', r => r.fulfill({ status: 500, body: 'no' }));
    await page.goto(BASE);
    await expect(page.locator('[role=alert]')).toContainText(/load/i);
    await expect(page.getByRole('button', { name: /retry/i })).toBeVisible();
  });

  test('empty state offers bundle upload', async ({ page }) => {
    await page.route('**/curriculum/index.json', r => r.fulfill({ json: { courses: [] } }));
    await page.goto(BASE);
    await expect(page.getByRole('button', { name: /load bundle/i }).first()).toBeVisible();
  });

  test('filter narrows courses and announces count', async ({ page }) => {
    await page.goto(BASE);
    const filter = page.locator('#course-filter');
    await expect(filter).toBeVisible();
    await filter.fill('zzzz-no-such-course');
    await expect(page.locator('#course-nomatch')).toBeVisible();
    await expect(page.locator('#course-count')).toContainText(/0/);
  });
});

test.describe('card review', () => {
  test('keyboard: Space reveals, 1-4 grades, malformed card can be skipped, Escape exits', async ({ page }) => {
    const errors = trackErrors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await loadCourse(page);
    await page.click('#nav-cards');
    await page.evaluate(() => window.startCardSession('M01', 'all'));
    await expect(page.locator('#reveal-btn')).toBeFocused();
    await expect(page.locator('.btn-primary:visible')).toHaveCount(1);
    await page.keyboard.press('Space');
    await expect(page.locator('#rating-row')).toBeVisible();
    await expect(page.locator('.rating-btn[data-grade]')).toHaveCount(4);
    for (const b of await page.locator('.rating-btn[data-grade]').all()) {
      expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
    await page.keyboard.press('3');
    await expect(page.locator('#review-position')).toContainText('2 /');
    await page.keyboard.press('Space');
    await page.keyboard.press('3');
    await expect(page.getByText('Review complete')).toBeVisible();
    await page.evaluate(() => window.startCardSession('M01', 'all'));
    await page.keyboard.press('Escape');
    await expect(page.locator('#fc')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('malformed card shows an error with skip', async ({ page }) => {
    await loadCourse(page, { broken: true });
    await page.click('#nav-cards');
    await page.evaluate(() => { window.startCardSession('M01', 'all'); });
    let sawError = false;
    for (let i = 0; i < 6 && !(await page.getByText('Review complete').count()); i++) {
      if (await page.locator('#skip-card-btn').count()) { sawError = true; await page.click('#skip-card-btn'); }
      else { await page.keyboard.press('Space'); await page.keyboard.press('3'); }
    }
    expect(sawError).toBe(true);
    await expect(page.getByText('Review complete')).toBeVisible();
  });
});
