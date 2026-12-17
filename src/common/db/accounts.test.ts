import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getAccount, listAccounts, replaceAccounts } from './accounts.ts';
import { account } from './fixtures.ts';
import { testDb } from './testDb.ts';

test('listAccounts mantém a ordem da sync e filtra por tipo', async () => {
  const db = await testDb();
  await replaceAccounts(
    db,
    [account({ id: 'z' }), account({ id: 'cc', kind: 'card' }), account({ id: 'a' })],
    false,
  );
  assert.deepEqual(
    (await listAccounts(db)).map((a) => a.id),
    ['z', 'cc', 'a'],
  );
  assert.deepEqual(
    (await listAccounts(db, 'card')).map((a) => a.id),
    ['cc'],
  );
  assert.equal((await getAccount(db, 'cc'))?.kind, 'card');
  assert.equal(await getAccount(db, 'nada'), null);
});

test('replaceAccounts com keepFilter não volta filter_applies de 1 para 0', async () => {
  const db = await testDb();
  await replaceAccounts(db, [account({ id: 'cc', kind: 'card', filterApplies: true })], false);
  await replaceAccounts(db, [account({ id: 'cc', kind: 'card', filterApplies: false })], true);
  assert.equal((await getAccount(db, 'cc'))?.filterApplies, true);
});

test('replaceAccounts sem keepFilter recalcula e remove as que saíram', async () => {
  const db = await testDb();
  await replaceAccounts(
    db,
    [account({ id: 'cc', kind: 'card', filterApplies: true }), account({ id: 'x' })],
    false,
  );
  await replaceAccounts(db, [account({ id: 'cc', kind: 'card', filterApplies: false })], false);
  assert.equal((await getAccount(db, 'cc'))?.filterApplies, false);
  assert.equal(await getAccount(db, 'x'), null);
});
