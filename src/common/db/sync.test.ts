import assert from 'node:assert/strict';
import { test } from 'node:test';

import { decodeSync } from '../sync/decodeSync.ts';
import { sampleSync } from '../sync/sample.ts';
import { billsOfCard } from './bills.ts';
import { writeSync } from './sync.ts';
import { getSyncState } from './syncState.ts';
import { testDb } from './testDb.ts';
import { txOfAccount } from './transactions.ts';

const t1 = sampleSync().transactions[0] ?? {};
const p1 = sampleSync().transactions[1] ?? {};

test('writeSync: a pendente some e a lançada entra uma vez só', async () => {
  const db = await testDb();
  await writeSync(db, decodeSync(sampleSync()), true);
  const posted = { ...p1, id: 't-posted', status: 'POSTED' };
  await writeSync(db, decodeSync(sampleSync({ from: '2026-11-01', transactions: [t1, posted] })), false);
  await writeSync(db, decodeSync(sampleSync({ from: '2026-11-01', transactions: [t1, posted] })), false);
  const ids = (await txOfAccount(db, 'acc', '2026-01-01', '2027-01-01')).map((t) => t.id);
  assert.deepEqual(ids, ['t-posted']);
});

test('writeSync grava estado, contas e faturas; sync curta mantém a data mais antiga', async () => {
  const db = await testDb();
  await writeSync(db, decodeSync(sampleSync()), true);
  await writeSync(db, decodeSync(sampleSync({ from: '2026-11-01' })), false);
  assert.deepEqual(await getSyncState(db), {
    lastSyncedAt: '2026-12-17T12:00:00Z',
    oldestDate: '2026-06-01',
    rulesVersion: 1,
  });
  const bills = await billsOfCard(db, 'cc');
  assert.deepEqual(
    bills.map((b) => [b.id, b.mine]),
    [
      ['cc:open', 200],
      ['b1', 900],
    ],
  );
});

test('writeSync completa apaga o que não veio', async () => {
  const db = await testDb();
  await writeSync(
    db,
    decodeSync(sampleSync({ transactions: [{ ...t1, id: 'velha', date: '2026-06-02' }] })),
    true,
  );
  await writeSync(db, decodeSync(sampleSync({ from: '2026-07-01', transactions: [] })), true);
  assert.deepEqual(await txOfAccount(db, 'cc', '2026-01-01', '2027-01-01'), []);
  assert.equal((await getSyncState(db))?.oldestDate, '2026-07-01');
});
