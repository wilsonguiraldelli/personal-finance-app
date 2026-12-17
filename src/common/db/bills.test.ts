import assert from 'node:assert/strict';
import { test } from 'node:test';

import { billsOfCard, billsOfMonth, upsertBills } from './bills.ts';
import { bill } from './fixtures.ts';
import { testDb } from './testDb.ts';

test('upsertBills mantém o mine antigo quando o novo vem null', async () => {
  const db = await testDb();
  await upsertBills(db, [bill({ id: 'b1', amount: 1000, mine: 400 })]);
  await upsertBills(db, [bill({ id: 'b1', amount: 1000, mine: null })]);
  const [b] = await billsOfCard(db, 'cc');
  assert.equal(b?.mine, 400);
});

test('upsertBills sem mine antigo usa o total', async () => {
  const db = await testDb();
  await upsertBills(db, [bill({ id: 'b1', amount: 1000, mine: null })]);
  assert.equal((await billsOfCard(db, 'cc'))[0]?.mine, 1000);
});

test('upsertBills com mine novo substitui', async () => {
  const db = await testDb();
  await upsertBills(db, [bill({ id: 'b1', mine: 50 })]);
  await upsertBills(db, [bill({ id: 'b1', mine: 70 })]);
  assert.equal((await billsOfCard(db, 'cc'))[0]?.mine, 70);
});

test('billsOfCard: aberta primeiro, depois por vencimento decrescente', async () => {
  const db = await testDb();
  await upsertBills(db, [
    bill({ id: 'old', dueDate: '2026-10-10' }),
    bill({ id: 'cc:open', status: 'OPEN', dueDate: null }),
    bill({ id: 'new', dueDate: '2026-11-10' }),
  ]);
  assert.deepEqual(
    (await billsOfCard(db, 'cc')).map((b) => b.id),
    ['cc:open', 'new', 'old'],
  );
});

test('billsOfMonth filtra pelo mês de referência', async () => {
  const db = await testDb();
  await upsertBills(db, [bill({ id: 'a', refMonth: '2026-11' }), bill({ id: 'b', refMonth: '2026-12' })]);
  assert.deepEqual(
    (await billsOfMonth(db, '2026-12')).map((b) => b.id),
    ['b'],
  );
});
