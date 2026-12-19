import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collectBackup, applyBackup, backupFilename, BACKUP_FORMAT } from '../app/modules/progress-backup.js';

function fakeStorage(init = {}) {
  const m = new Map(Object.entries(init));
  return {
    get length() { return m.size; },
    key: i => [...m.keys()][i] ?? null,
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    dump: () => Object.fromEntries(m),
  };
}

test('collectBackup keeps Grove keys and skips others and pending bundles', () => {
  const s = fakeStorage({
    grove_progress_a: '{"lessons":{"1":true}}',
    'grove-theme': 'forest',
    'grove:sandbox': '{}',
    grove_pending_bundle_a: 'huge',
    unrelated: 'x',
  });
  const b = collectBackup(s, new Date('2026-12-19T00:00:00Z'));
  assert.equal(b.format, BACKUP_FORMAT);
  assert.deepEqual(Object.keys(b.data).sort(), ['grove-theme', 'grove:sandbox', 'grove_progress_a']);
  assert.equal(backupFilename(new Date('2026-12-19T10:00:00Z')), 'grove-progress-2026-12-19.json');
});

test('applyBackup round-trips into another storage and ignores foreign keys', () => {
  const from = fakeStorage({ grove_progress_a: '{"x":1}' });
  const to = fakeStorage({ unrelated: 'keep' });
  const backup = collectBackup(from);
  backup.data.evil = 'nope';
  assert.equal(applyBackup(to, backup), 1);
  assert.deepEqual(to.dump(), { unrelated: 'keep', grove_progress_a: '{"x":1}' });
});

test('applyBackup rejects files that are not Grove backups', () => {
  assert.throws(() => applyBackup(fakeStorage(), { hello: 1 }), /not a Grove backup/);
  assert.throws(() => applyBackup(fakeStorage(), null), /not a Grove backup/);
});
