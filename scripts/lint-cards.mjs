import { lintDeck } from './lib/card-lint.mjs';
import { loadDeck, parseArgs, isMain } from './lib/cards-io.mjs';

export function formatReport(deck, result, { fixReport = false } = {}) {
  const { stats } = result;
  const lines = [`${deck.slug}: ${stats.total} cards, ${stats.failing} with errors, ${stats.withWarnings} with warnings`];
  for (const [rule, c] of Object.entries(stats.byRule).sort((a, b) => b[1].errors + b[1].warnings - (a[1].errors + a[1].warnings))) {
    lines.push(`  ${rule.padEnd(20)} errors=${c.errors} warnings=${c.warnings}`);
  }
  if (fixReport) {
    for (const [id, r] of Object.entries(result.perCard)) {
      if (!r.errors.length && !r.warnings.length) continue;
      lines.push(`\n${id}`);
      for (const e of r.errors) lines.push(`  [error] ${e.rule}: ${e.message}`);
      for (const w of r.warnings) lines.push(`  [warn]  ${w.rule}: ${w.message}`);
    }
  }
  return lines.join('\n');
}

export function runLint(slugOrPath, opts = {}) {
  const deck = loadDeck(slugOrPath, opts.root);
  return { deck, result: lintDeck(deck.cards) };
}

if (isMain(import.meta.url)) {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  try {
    const { deck, result } = runLint(positional[0]);
    if (flags.json) console.log(JSON.stringify({ slug: deck.slug, ...result }, null, 2));
    else console.log(formatReport(deck, result, { fixReport: !!flags['fix-report'] }));
    process.exit(result.stats.failing ? 1 : 0);
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
}
