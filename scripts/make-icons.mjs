// Renders app/icons/*.png from an inline SVG. Run: node scripts/make-icons.mjs (needs @playwright/test).
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const out = path.resolve(import.meta.dirname, '..', 'app', 'icons');
fs.mkdirSync(out, { recursive: true });

const svg = size => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#1f6f5c"/>
<path d="M256 96c-70 40-108 100-108 168 0 52 36 92 84 100v52h48v-52c48-8 84-48 84-100 0-68-38-128-108-168z" fill="#f6f6f1"/>
<path d="M256 168v176M256 232l-44-34M256 280l44-34" stroke="#1f6f5c" stroke-width="16" stroke-linecap="round" fill="none"/>
</svg>`;

const browser = await chromium.launch();
for (const [name, size] of [['icon-192', 192], ['icon-512', 512], ['apple-touch-icon', 180]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0">${svg(size)}</body>`);
  await page.screenshot({ path: path.join(out, `${name}.png`) });
  await page.close();
}
await browser.close();
console.log('icons written to', out);
