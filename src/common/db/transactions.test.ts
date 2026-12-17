import assert from 'node:assert/strict';
import { test } from 'node:test';

import { upsertBills } from './bills.ts';
import { bill, tx } from './fixtures.ts';
import { testDb } from './testDb.ts';
import {
  bankOutflows,
  categoryTotals,
  replaceFrom,
  spentByAccount,
  spentTotals,
  topSpending,
  txOfAccount,
  txOfBill,
} from './transactions.ts';

test('replaceFrom apaga a pendente de depois de from e mantém as anteriores', async () => {
  const db = await testDb();
  await replaceFrom(db, '2026-06-01', [
    tx({ id: 'antiga', date: '2026-10-15' }),
    tx({ id: 'p1', date: '2026-11-20', pending: true }),
  ]);
  await replaceFrom(db, '2026-11-01', [tx({ id: 't1', date: '2026-11-21' })]);
  const ids = (await txOfAccount(db, 'acc', '2026-01-01', '2027-01-01')).map((t) => t.id);
  assert.deepEqual(ids, ['t1', 'antiga']);
});

test('txOfAccount e txOfBill devolvem os campos em camelCase e booleanos', async () => {
  const db = await testDb();
  await replaceFrom(db, '2026-01-01', [
    tx({
      id: 'c',
      kind: 'card',
      accountId: 'cc',
      billId: 'cc:open',
      amount: 5,
      isMine: false,
      pending: true,
    }),
  ]);
  const [t] = await txOfBill(db, 'cc:open');
  assert.equal(t?.kind, 'card');
  assert.equal(t?.isMine, false);
  assert.equal(t?.pending, true);
  assert.equal(t?.categoryGroupName, 'Alimentação');
});

test('categoryTotals agrupa por categoria raiz, só o que conta, maior primeiro', async () => {
  const db = await testDb();
  await replaceFrom(db, '2026-01-01', [
    tx({ id: '1', billId: 'b', spendAmount: 10, categoryGroup: '08', categoryGroupName: 'Alimentação' }),
    tx({ id: '2', billId: 'b', spendAmount: 15.5, categoryGroup: '08', categoryGroupName: 'Alimentação' }),
    tx({ id: '3', billId: 'b', spendAmount: 40, categoryGroup: '19', categoryGroupName: 'Transporte' }),
    tx({ id: '4', billId: 'b', spendAmount: 0, categoryGroup: '05', categoryGroupName: 'Transferências' }),
    tx({ id: '5', billId: 'outra', spendAmount: 99 }),
  ]);
  assert.deepEqual(await categoryTotals(db, 'b'), [
    { group: '19', name: 'Transporte', amount: 40 },
    { group: '08', name: 'Alimentação', amount: 25.5 },
  ]);
});

test('spentByAccount soma só o mês pedido e só contas bancárias', async () => {
  const db = await testDb();
  await replaceFrom(db, '2026-01-01', [
    tx({ id: '1', date: '2026-11-30', spendAmount: 10 }),
    tx({ id: '2', date: '2026-12-01', spendAmount: 20 }),
    tx({ id: '3', date: '2026-12-31', spendAmount: 5.25 }),
    tx({ id: '4', date: '2027-01-01', spendAmount: 7 }),
    tx({ id: '5', date: '2026-12-02', spendAmount: 50, kind: 'card', accountId: 'cc' }),
  ]);
  assert.deepEqual(await spentByAccount(db, '2026-12-01', '2027-01-01'), [
    { accountId: 'acc', spent: 25.25 },
  ]);
});

test('bankOutflows lista só saídas das contas no período', async () => {
  const db = await testDb();
  await replaceFrom(db, '2026-01-01', [
    tx({ id: 'out', date: '2026-12-02', amount: -5 }),
    tx({ id: 'in', date: '2026-12-03', amount: 5, inflow: true }),
    tx({ id: 'fora', date: '2026-11-03', amount: -5 }),
  ]);
  assert.deepEqual(
    (await bankOutflows(db, '2026-12-01', '2027-01-01')).map((t) => t.id),
    ['out'],
  );
});

async function spendingDb() {
  const db = await testDb();
  await upsertBills(db, [
    bill({ id: 'b-dez', refMonth: '2026-12', mine: 300, amount: 500 }),
    bill({ id: 'b-nov', refMonth: '2026-11', mine: 100 }),
    bill({ id: 'oculto', cardId: 'cc2', refMonth: '2026-12', mine: 999 }),
  ]);
  await replaceFrom(db, '2026-01-01', [
    tx({
      id: 'mercado',
      kind: 'card',
      accountId: 'cc',
      billId: 'b-dez',
      date: '2026-12-10',
      spendAmount: 80,
    }),
    tx({ id: 'tv', kind: 'card', accountId: 'cc', billId: 'b-dez', date: '2026-12-01', spendAmount: 2000 }),
    tx({ id: 'nov', kind: 'card', accountId: 'cc', billId: 'b-nov', date: '2026-12-02', spendAmount: 5000 }),
    tx({
      id: 'adicional',
      kind: 'card',
      accountId: 'cc',
      billId: 'b-dez',
      date: '2026-12-11',
      spendAmount: 0,
    }),
    tx({ id: 'pix', date: '2026-12-12', spendAmount: 50 }),
    tx({ id: 'outra-conta', accountId: 'acc2', date: '2026-12-12', spendAmount: 70 }),
  ]);
  return db;
}

const DEZ = { month: '2026-12', from: '2026-12-01', to: '2027-01-01', accountIds: ['acc'], cardIds: ['cc'] };

test('topSpending recent ordena por data e respeita o LIMIT', async () => {
  const db = await spendingDb();
  const ids = (await topSpending(db, { ...DEZ, mode: 'recent', limit: 2 })).map((t) => t.id);
  assert.deepEqual(ids, ['pix', 'mercado']);
});

test('topSpending top ordena por valor, só faturas do mês e contas pedidas', async () => {
  const db = await spendingDb();
  const ids = (await topSpending(db, { ...DEZ, mode: 'top', limit: 5 })).map((t) => t.id);
  assert.deepEqual(ids, ['tv', 'mercado', 'pix']);
});

test('topSpending sem contas nem cartões devolve vazio', async () => {
  const db = await spendingDb();
  const r = await topSpending(db, { ...DEZ, accountIds: [], cardIds: [], mode: 'top', limit: 5 });
  assert.deepEqual(r, []);
});

test('spentTotals soma mine das faturas do mês e o que saiu das contas', async () => {
  const db = await spendingDb();
  assert.deepEqual(await spentTotals(db, DEZ), { cards: 300, accounts: 50 });
});
