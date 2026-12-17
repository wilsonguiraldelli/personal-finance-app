import assert from 'node:assert/strict';
import { test } from 'node:test';

import { listConnections, replaceConnections } from './connections.ts';
import { clearFinanceData, getSyncState, setSyncState } from './syncState.ts';
import { testDb } from './testDb.ts';

test('replaceConnections substitui tudo e mantém a ordem', async () => {
  const db = await testDb();
  const c = { imageUrl: null, status: 'UPDATED', updatedAt: null };
  await replaceConnections(db, [{ id: 'x', name: 'X', ...c }]);
  await replaceConnections(db, [
    { id: 'b', name: 'B', ...c },
    { id: 'a', name: 'A', ...c },
  ]);
  assert.deepEqual(
    (await listConnections(db)).map((r) => r.id),
    ['b', 'a'],
  );
});

test('syncState grava, lê e clearFinanceData apaga', async () => {
  const db = await testDb();
  assert.equal(await getSyncState(db), null);
  await setSyncState(db, { lastSyncedAt: '2026-12-17T10:00:00Z', oldestDate: '2026-06-01', rulesVersion: 1 });
  await setSyncState(db, { lastSyncedAt: '2026-12-17T11:00:00Z', oldestDate: '2026-06-01', rulesVersion: 1 });
  assert.deepEqual(await getSyncState(db), {
    lastSyncedAt: '2026-12-17T11:00:00Z',
    oldestDate: '2026-06-01',
    rulesVersion: 1,
  });
  await clearFinanceData(db);
  assert.equal(await getSyncState(db), null);
});
