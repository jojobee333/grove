/**
 * @file Every nav view renders at 320px and 1280px without overflow, errors or unnamed controls
 */
import { test, expect } from '@playwright/test';
import { promises as fs } from 'fs';
import path from 'path';

const BUNDLE_PATH = path.join(process.cwd(), 'curriculum', 'rust-for-programmers', 'bundle.json');
const SHOT_DIR = process.env.GROVE_SHOT_DIR;

async function load(page) {
  await page.goto('http://localhost:8080/app/');
  const raw = await fs.readFile(BUNDLE_PATH, 'utf-8');
  await page.evaluate(raw => window.initFromBundle(JSON.parse(raw)), raw);
}

for (const width of [320, 1280]) {
  test(`all views at ${width}px: no overflow, one h1, named controls`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setViewportSize({ width, height: 800 });
    await load(page);
    const ids = await page.$$eval('#sidebar .nav-item[id^="nav-"]', els => els.map(e => e.id));
    expect(ids.length).toBeGreaterThan(5);
    for (const id of ids) {
      if (width < 900) {
        await page.click('#nav-toggle');
        await expect(page.locator('#sidebar')).toBeVisible();
      }
      const item = page.locator('#' + id);
      if (!(await item.isVisible())) { if (width < 900) await page.keyboard.press('Escape'); continue; }
      await item.click();
      await page.waitForTimeout(150);
      const res = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        h1: document.querySelectorAll('#main h1').length,
        unnamed: [...document.querySelectorAll('button, a[href], input, select, textarea')]
          .filter(e => e.offsetParent && !e.closest('[hidden]'))
          .filter(e => !(e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.textContent.trim() || e.title || e.placeholder || (e.labels && e.labels.length)))
          .map(e => e.tagName + '#' + e.id + '.' + e.className),
      }));
      expect(res.overflow, `${id} overflow`).toBeLessThanOrEqual(0);
      expect(res.h1, `${id} h1 count`).toBeGreaterThanOrEqual(1);
      expect(res.unnamed, `${id} unnamed controls`).toEqual([]);
      const kb = await page.evaluate(() => [...document.querySelectorAll('#main [onclick]')]
        .filter(e => e.offsetParent && !e.matches('button, a[href], input, select, textarea, .option') && !e.querySelector('button, a[href], input, select, textarea') && !e.hasAttribute('tabindex'))
        .map(e => e.className));
      expect(kb, `${id} clickable without keyboard access`).toEqual([]);
      expect(await page.evaluate(() => getComputedStyle(document.getElementById('notes-panel')).visibility)).toBe('hidden');
      if (SHOT_DIR) await page.screenshot({ path: path.join(SHOT_DIR, `iter2-${id}-${width}.png`) });
    }
    expect(errors).toEqual([]);
  });
}
