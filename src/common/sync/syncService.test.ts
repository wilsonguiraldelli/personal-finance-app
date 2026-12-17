import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getSyncState, setSyncState } from '../db/syncState.ts';
import { testDb } from '../db/testDb.ts';
import type { Db } from '../db/types.ts';
import { sampleSync } from './sample.ts';
import { createSyncService } from './syncService.ts';

const now = () => new Date(2026, 11, 17, 10, 0);

test('duas syncs pedidas juntas fazem um fetch só', async () => {
  const db = await testDb();
  const calls: string[] = [];
  let release: () => void = () => {};
  const gate = new Promise<void>((r) => (release = r));
  const svc = createSyncService({
    getDb: (): Promise<Db> => Promise.resolve(db),
    now,
    fetchSync: async (from) => {
      calls.push(from);
      await gate;
      return sampleSync({ from });
    },
  });
  const a = svc.syncOnce();
  const b = svc.syncOnce();
  release();
  await Promise.all([a, b]);
  assert.deepEqual(calls, ['2026-06-01']);
  assert.equal((await getSyncState(db))?.oldestDate, '2026-06-01');
});

test('rules_version diferente numa sync curta refaz como completa', async () => {
  const db = await testDb();
  await setSyncState(db, { lastSyncedAt: '2026-12-16T00:00:00Z', oldestDate: '2026-06-01', rulesVersion: 1 });
  const calls: string[] = [];
  const svc = createSyncService({
    getDb: () => Promise.resolve(db),
    now,
    fetchSync: (from) => {
      calls.push(from);
      return Promise.resolve(sampleSync({ from, rules_version: 2 }));
    },
  });
  await svc.syncOnce();
  assert.deepEqual(calls, ['2026-11-01', '2026-06-01']);
  assert.equal((await getSyncState(db))?.rulesVersion, 2);
});

test('erro no fetch não grava nada e libera a próxima sync', async () => {
  const db = await testDb();
  let fail = true;
  const svc = createSyncService({
    getDb: () => Promise.resolve(db),
    now,
    fetchSync: (from) =>
      fail ? Promise.reject(new Error('offline')) : Promise.resolve(sampleSync({ from })),
  });
  await assert.rejects(svc.syncOnce());
  assert.equal(await getSyncState(db), null);
  fail = false;
  await svc.syncOnce();
  assert.ok(await getSyncState(db));
});
