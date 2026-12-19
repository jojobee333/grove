/**
 * @file Learning upgrades: v2 cloze review, pretest, outcomes, Anki text export
 */
import { test, expect } from '@playwright/test';
import { promises as fs } from 'fs';
import path from 'path';

const BUNDLE_PATH = path.join(process.cwd(), 'curriculum', 'rust-for-programmers', 'bundle.json');

async function load(page, mutate) {
  await page.goto('http://localhost:8080/app/');
  const raw = await fs.readFile(BUNDLE_PATH, 'utf-8');
  await page.evaluate(({ raw, mutateSrc }) => {
    const b = JSON.parse(raw);
    new Function('b', mutateSrc)(b);
    window.initFromBundle(b);
  }, { raw, mutateSrc: mutate });
}

const V2 = `
  const m = b.course.modules[0].id;
  b.cards = [
    { id: 'V2-1', type: 'cloze', module: m, lesson: 'L01', front: 'Rust uses {{c1::ownership::a memory model}} for safety.', back: '', guid: 'g-v2-1', extra: 'Extra detail here', mnemonic: 'Own it', hint: 'think memory', concepts: ['cargo'], source_ref: 'S1' },
    { id: 'V2-2', type: 'definition', module: m, lesson: 'L01', front: 'What is Cargo?', back: 'A build tool', guid: 'g-v2-2', concepts: ['cargo'], source_ref: 'S1' },
  ];
  b.cards.forEach(c => { c.sr = { ease: 2.5, interval: 1, reviews: 1, lapses: 4, next_review: '2000-01-01' }; });
  b.course.outcomes = [{ id: 'O1', text: 'Explain ownership', bloom: 'understand', modules: [m] }];
  b.pretest = { questions: [
    { id: 'p1', type: 'mcq', question: 'Pick A', options: { A: 'a', B: 'b' }, correct: 'A', concepts: ['cargo'] },
    { id: 'p2', type: 'mcq', question: 'Pick B', options: { A: 'a', B: 'b' }, correct: 'B', concepts: ['fn-main'] },
  ] };
`;

test.describe('learning upgrades', () => {
  test('v2 cloze card review reveals extras and shows 4 grade buttons', async ({ page }) => {
    await load(page, V2 + 'b.cards.pop();');
    await page.click('#nav-cards');
    await page.evaluate(() => {
      const m = 'M01';
      window.startCardSession(m, 'all');
    });
    await expect(page.locator('#gc-question')).toContainText('[a memory model]');
    await expect(page.locator('[data-testid=leech-badge]')).toBeVisible();
    await page.click('#reveal-btn');
    await expect(page.locator('#gc-question')).toContainText('ownership');
    await expect(page.locator('#gc-answer')).toContainText('Extra detail here');
    await expect(page.locator('.rating-btn[data-grade]')).toHaveCount(4);
  });

  test('pretest flow scores known vs gap', async ({ page }) => {
    await load(page, V2);
    await expect(page.locator('#pretest-offer')).toBeVisible();
    await page.click('#pretest-start-btn');
    await page.click('#pt-p1-A');
    await page.click('#pt-p2-A');
    await page.click('#pretest-submit-btn');
    await expect(page.locator('#pretest-known')).toContainText('(1/1)');
    await expect(page.locator('#pretest-gaps')).toContainText('(0/1)');
  });

  test('outcomes appear in the progress view', async ({ page }) => {
    await load(page, V2);
    await page.click('#nav-progress');
    await expect(page.locator('#outcomes-section')).toBeVisible();
    await expect(page.locator('.outcome-row[data-outcome-id="O1"]')).toContainText('Explain ownership');
  });

  test('Anki plain-text export downloads a v2 file', async ({ page }) => {
    await load(page, V2);
    await page.click('#nav-cards');
    const dl = page.waitForEvent('download', { timeout: 5000 });
    await page.click('#anki-export-btn');
    const download = await dl;
    const file = await download.path();
    const text = await fs.readFile(file, 'utf-8');
    expect(text).toContain('#guid column:1');
    expect(text).toContain('Grove Cloze');
    expect(text).toContain('g-v2-2\tGrove Basic');
    await expect(page.locator('#anki-export-panel')).toContainText('npm run anki:sync');
  });
});
