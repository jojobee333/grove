import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const GROVE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

export function resolveCardsPath(slugOrPath, root = GROVE_ROOT) {
  if (!slugOrPath) throw new Error('Missing <slug|path> argument');
  const direct = resolve(slugOrPath);
  if (existsSync(direct)) {
    return statSync(direct).isDirectory() ? join(direct, 'cards.json') : direct;
  }
  const p = join(root, 'curriculum', slugOrPath, 'cards.json');
  if (!existsSync(p)) throw new Error(`cards.json not found for "${slugOrPath}" (looked in ${p})`);
  return p;
}

export function loadDeck(slugOrPath, root = GROVE_ROOT) {
  const cardsPath = resolveCardsPath(slugOrPath, root);
  const data = JSON.parse(readFileSync(cardsPath, 'utf8'));
  const cards = Array.isArray(data) ? data : data.cards ?? [];
  const slug = data.slug ?? (cardsPath.split(/[\\/]/).slice(-2, -1)[0]);
  let course = null;
  const coursePath = join(dirname(cardsPath), 'course.json');
  if (existsSync(coursePath)) {
    try { course = JSON.parse(readFileSync(coursePath, 'utf8')); } catch { /* optional */ }
  }
  return { cards, slug, topic: data.topic ?? course?.topic ?? slug, generated: data.generated, course, cardsPath };
}

export function parseArgs(argv, valueFlags = []) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (v !== undefined) flags[k] = v;
      else if (valueFlags.includes(k)) flags[k] = argv[++i];
      else flags[k] = true;
    } else positional.push(a);
  }
  return { flags, positional };
}

export const isMain = (metaUrl) => process.argv[1] && metaUrl === new URL(`file:///${resolve(process.argv[1]).replace(/\\/g, '/')}`).href;
