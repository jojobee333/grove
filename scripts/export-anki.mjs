import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lintDeck } from './lib/card-lint.mjs';
import { exportCards } from './lib/anki.mjs';
import { GROVE_ROOT, loadDeck, parseArgs, isMain } from './lib/cards-io.mjs';

// Returns { ok, outDir, apkgPath, ... }. When lint errors exist and !force, nothing is written.
export function exportAnki(slugOrPath, { force = false, root = GROVE_ROOT, outRoot, log = () => {} } = {}) {
  const deck = loadDeck(slugOrPath, root);
  const lint = lintDeck(deck.cards);
  const outDir = join(outRoot ?? join(root, 'exports'), deck.slug);
  if (lint.stats.failing && !force) {
    log(`Refusing to export: ${lint.stats.failing} card(s) have lint errors (use --force to override)`);
    return { ok: false, lint, deck, outDir };
  }
  mkdirSync(outDir, { recursive: true });
  const out = exportCards(deck.cards, {
    slug: deck.slug, course: deck.course ?? { topic: deck.topic }, workDir: outDir, generated: deck.generated,
  });
  const apkgPath = join(outDir, `${deck.slug}.apkg`);
  writeFileSync(apkgPath, out.apkg);
  writeFileSync(join(outDir, `${deck.slug}.txt`), out.tsv);
  writeFileSync(join(outDir, `${deck.slug}.lint.json`), JSON.stringify({ slug: deck.slug, ...lint }, null, 2));
  log(`Exported ${out.notes.length} notes / ${out.cardCount} cards -> ${apkgPath}`);
  return { ok: true, lint, deck, outDir, apkgPath, notes: out.notes.length, cards: out.cardCount };
}

if (isMain(import.meta.url)) {
  const { flags, positional } = parseArgs(process.argv.slice(2), ['out']);
  try {
    const r = exportAnki(positional[0], { force: !!flags.force, outRoot: flags.out, log: console.log });
    process.exit(r.ok ? 0 : 1);
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
}
