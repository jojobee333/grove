import { exportAnki } from './export-anki.mjs';
import { importApkg } from './import-anki.mjs';
import { formatReport } from './lint-cards.mjs';
import { parseArgs, isMain } from './lib/cards-io.mjs';

export async function syncAnki(slug, { force = false, dryRun = false, url, log = console.log, ...rest } = {}) {
  const r = exportAnki(slug, { force, log, ...rest });
  if (!r.ok) {
    log(formatReport(r.deck, r.lint));
    return { ok: false, exported: r };
  }
  const imported = await importApkg(r.apkgPath, { dryRun, url, log });
  return { ok: true, exported: r, imported };
}

if (isMain(import.meta.url)) {
  const { flags, positional } = parseArgs(process.argv.slice(2), ['url']);
  try {
    const r = await syncAnki(positional[0], { force: !!flags.force, dryRun: !!flags['dry-run'], url: flags.url });
    process.exit(r.ok ? 0 : 1);
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
}
