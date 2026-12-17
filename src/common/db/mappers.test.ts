import assert from 'node:assert/strict';
import { test } from 'node:test';

import { account, bill, tx } from './fixtures.ts';
import {
  toAccountStatement,
  toAccountTransaction,
  toBankAccount,
  toBill,
  toCard,
  toCardStatement,
  toCardTransaction,
} from './mappers.ts';

test('toBill: status em minúsculas, PAST vira past', () => {
  const b = toBill(bill({ id: 'b1', status: 'PAST', mine: 40 }));
  assert.equal(b.status, 'past');
  assert.equal(b.mine, 40);
  assert.equal(toBill(bill({ id: 'b2', status: 'OPEN', mine: null, amount: 9 })).mine, 9);
});

test('toCard monta banco e faturas', () => {
  const c = toCard(
    account({
      id: 'cc',
      kind: 'card',
      number: '5623',
      brand: 'VISA',
      institutionName: 'C6 Bank',
      institutionColor: '#000',
    }),
    [bill({ id: 'cc:open', status: 'OPEN' })],
  );
  assert.deepEqual(c.institution, { name: 'C6 Bank', imageUrl: null, color: '#000' });
  assert.equal(c.number, '5623');
  assert.equal(c.bills[0]?.status, 'open');
});

test('toCardTransaction monta a parcela a partir das colunas', () => {
  const t = toCardTransaction(
    tx({ id: 't', kind: 'card', installmentNumber: 2, installmentTotal: 10, cardLast4: '5623' }),
  );
  assert.deepEqual(t.installment, { number: 2, total: 10 });
  assert.equal(t.category, 'Supermercado');
  assert.equal(t.cardLast4, '5623');
  assert.equal(
    toCardTransaction(tx({ id: 'u', installmentNumber: 1, installmentTotal: 1 })).installment,
    null,
  );
});

test('toAccountTransaction monta pagamento e outra parte', () => {
  const t = toAccountTransaction(
    tx({ id: 'p', paymentMethod: 'PIX', cpName: 'João', cpBank: '260', notSpending: 'own_transfer' }),
  );
  assert.equal(t.payment?.method, 'PIX');
  assert.equal(t.payment?.counterparty?.name, 'João');
  assert.equal(t.notSpending, 'own_transfer');
  assert.equal(toAccountTransaction(tx({ id: 'q' })).payment, null);
  assert.equal(toAccountTransaction(tx({ id: 'r', notSpending: 'xyz' })).notSpending, null);
});

test('toCardStatement soma participação e conta só as compras que contam', () => {
  const card = toCard(account({ id: 'cc', kind: 'card' }), []);
  const st = toCardStatement(
    card,
    toBill(bill({ id: 'b', amount: 500, mine: 300 })),
    [tx({ id: 'a', spendAmount: 100 }), tx({ id: 'b', spendAmount: 0 }), tx({ id: 'c', spendAmount: 200 })],
    [
      { group: '08', name: 'Alimentação', amount: 150 },
      { group: '19', name: 'Transporte', amount: 50 },
    ],
  );
  assert.equal(st.mine, 300);
  assert.equal(st.total, 500);
  assert.equal(st.purchasesCount, 2);
  assert.deepEqual(st.categories[0], { id: '08', name: 'Alimentação', amount: 150, share: 0.75 });
});

test('toAccountStatement soma entradas e saídas', () => {
  const st = toAccountStatement(toBankAccount(account({ id: 'acc' })), '2026-12', [
    tx({ id: 'in', amount: 100, inflow: true }),
    tx({ id: 'out', amount: -30.5 }),
    tx({ id: 'out2', amount: -10 }),
  ]);
  assert.equal(st.income, 100);
  assert.equal(st.expenses, 40.5);
  assert.equal(st.transactions.length, 3);
});
