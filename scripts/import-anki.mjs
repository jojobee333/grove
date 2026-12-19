import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { readApkg, MODEL_NAMES, MODEL_FIELDS, CSS, templates } from './lib/anki.mjs';
import { parseArgs, isMain } from './lib/cards-io.mjs';

export const DEFAULT_URL = 'http://127.0.0.1:8765';

export const defaultAnkiPath = () =>
  join(process.env.LOCALAPPDATA ?? '', 'Programs', 'Anki', 'anki.exe');

export function defaultLauncher(exe, args) {
  const child = spawn(exe, args, { detached: true, stdio: 'ignore' });
  child.on('error', () => {});
  child.unref();
}

async function invoke(url, action, params, fetchImpl) {
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ action, version: 6, params: params ?? {} }),
  });
  const body = await res.json();
  if (body.error) throw new Error(`AnkiConnect ${action}: ${body.error}`);
  return body.result;
}

const searchEscape = (s) => s.replace(/([\\"*_:])/g, '\\$1');

async function upsertNotes(url, apkg, workDir, fetchImpl, log) {
  const pkg = readApkg(apkg, workDir);
  const have = new Set(await invoke(url, 'modelNames', {}, fetchImpl));
  const missing = [...new Set(pkg.notes.map((n) => n.model))].filter((m) => !have.has(m));
  for (const name of missing) {
    const kind = Object.keys(MODEL_NAMES).find((k) => MODEL_NAMES[k] === name);
    if (!kind) throw new Error(`Note type missing in Anki and not a Grove type: ${name}`);
    await invoke(url, 'createModel', {
      modelName: name,
      inOrderFields: MODEL_FIELDS[kind],
      css: CSS,
      isCloze: kind === 'cloze',
      cardTemplates: templates(kind).map((t) => ({ Name: t.name, Front: t.qfmt, Back: t.afmt })),
    }, fetchImpl);
  }
  for (const deck of new Set(pkg.notes.map((n) => n.deck))) {
    await invoke(url, 'createDeck', { deck }, fetchImpl);
  }
  let added = 0;
  let updated = 0;
  for (const n of pkg.notes) {
    const guidTag = `guid-${n.guid}`;
    const ids = await invoke(url, 'findNotes', { query: `tag:${searchEscape(guidTag)}` }, fetchImpl);
    if (ids?.length) {
      await invoke(url, 'updateNoteFields', { note: { id: ids[0], fields: n.fields } }, fetchImpl);
      updated++;
    } else {
      await invoke(url, 'addNotes', {
        notes: [{ deckName: n.deck, modelName: n.model, fields: n.fields, tags: [...n.tags, guidTag], options: { allowDuplicate: true } }],
      }, fetchImpl);
      added++;
    }
  }
  log(`Fallback upsert: ${added} added, ${updated} updated`);
  return { added, updated };
}

export async function importApkg(apkgPath, opts = {}) {
  const {
    url = process.env.ANKICONNECT_URL ?? DEFAULT_URL,
    dryRun = false,
    launcher = defaultLauncher,
    ankiPath = defaultAnkiPath(),
    fetchImpl = globalThis.fetch,
    log = console.log,
    timeoutMs = 3000,
  } = opts;
  const apkg = resolve(apkgPath);
  if (!existsSync(apkg)) throw new Error(`apkg not found: ${apkg}`);
  const workDir = opts.workDir ?? dirname(apkg);
  const timed = (u, init) => fetchImpl(u, { ...init, signal: AbortSignal.timeout(timeoutMs) });

  let version = null;
  try {
    version = await invoke(url, 'version', {}, timed);
  } catch {
    version = null;
  }

  if (version === null) {
    const exeExists = existsSync(ankiPath);
    const plan = { mode: 'launch', reachable: false, ankiPath, ankiFound: exeExists, apkg };
    log(`AnkiConnect not reachable at ${url}.`);
    if (dryRun) {
      log(`[dry-run] Would ${exeExists ? `launch ${ankiPath} "${apkg}"` : `report missing Anki at ${ankiPath}`}.`);
      return { ...plan, dryRun: true };
    }
    if (!exeExists) {
      log(`Anki not found at ${ankiPath}. Open Anki and use File > Import, choosing:\n  ${apkg}`);
      return { ...plan, launched: false };
    }
    launcher(ankiPath, [apkg]);
    log(`Launched Anki with the package. In the import dialog click "Import" (leave "Update existing notes" on) and confirm the summary.`);
    return { ...plan, launched: true };
  }

  if (dryRun) {
    log(`[dry-run] AnkiConnect v${version} reachable at ${url}. Would importPackage ${apkg} (fallback: createModel/createDeck/findNotes/addNotes upsert).`);
    return { mode: 'ankiconnect', reachable: true, version, dryRun: true, apkg };
  }

  try {
    await invoke(url, 'importPackage', { path: apkg }, fetchImpl);
    log(`Imported ${apkg} via AnkiConnect importPackage.`);
    return { mode: 'ankiconnect', reachable: true, version, method: 'importPackage', apkg };
  } catch (e) {
    log(`importPackage failed (${e.message}); falling back to note upsert.`);
    const r = await upsertNotes(url, await readFile(apkg), workDir, fetchImpl, log);
    return { mode: 'ankiconnect', reachable: true, version, method: 'upsert', apkg, ...r };
  }
}

if (isMain(import.meta.url)) {
  const { flags, positional } = parseArgs(process.argv.slice(2), ['url']);
  try {
    let target = positional[0];
    if (!target) throw new Error('Usage: node scripts/import-anki.mjs <slug|path.apkg> [--dry-run] [--url=...]');
    if (!target.toLowerCase().endsWith('.apkg')) target = join(resolve(import.meta.dirname, '..'), 'exports', target, `${target}.apkg`);
    await importApkg(target, { dryRun: !!flags['dry-run'], url: flags.url });
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
