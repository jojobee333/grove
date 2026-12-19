/**
 * progress-backup.js
 * Export/import of all Grove data kept in localStorage (progress, notes, projects, settings).
 */

export const BACKUP_FORMAT = 'grove-backup/1';
const OWN_KEY = /^grove[_:-]/;
const EXCLUDED = /^grove_pending_bundle_/;

const isBackupKey = k => OWN_KEY.test(k) && !EXCLUDED.test(k);

export function collectBackup(storage, now = new Date()) {
  const data = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (isBackupKey(key)) data[key] = storage.getItem(key);
  }
  return { format: BACKUP_FORMAT, exported_at: now.toISOString(), data };
}

export function backupFilename(now = new Date()) {
  return `grove-progress-${now.toISOString().slice(0, 10)}.json`;
}

/** Throws on an invalid file; returns the number of entries restored. */
export function applyBackup(storage, backup) {
  if (!backup || backup.format !== BACKUP_FORMAT || typeof backup.data !== 'object' || backup.data === null) {
    throw new Error('This is not a Grove backup file.');
  }
  const entries = Object.entries(backup.data).filter(([k, v]) => isBackupKey(k) && typeof v === 'string');
  for (const [k, v] of entries) storage.setItem(k, v);
  return entries.length;
}

export function downloadBackup(storage) {
  const blob = new Blob([JSON.stringify(collectBackup(storage), null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = backupFilename();
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export async function importBackupFile(storage, file) {
  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  return applyBackup(storage, parsed);
}
