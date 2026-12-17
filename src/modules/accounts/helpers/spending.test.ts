import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { SpendingTransaction } from '@/common/types/api';

import { notSpendingLabel, spendingView, spentIn } from './spending.ts';

function tx(
  id: string,
  accountId: string,
  notSpending: SpendingTransaction['notSpending'] = null,
): SpendingTransaction {
  return {
    id,
    accountId,
    notSpending,
    date: '2026-11-10',
    description: id,
    amount: -10,
    category: '',
    inflow: false,
    pending: false,
    descriptionRaw: null,
    balance: null,
    operationType: null,
    payment: null,
  };
}

const spending = {
  month: '2026-11',
  total: 155.4,
  accounts: [
    { id: 'a', spent: 30 },
    { id: 'b', spent: 120.4 },
    { id: 'c', spent: 5 },
  ],
  transactions: [
    tx('mercado', 'a'),
    tx('pix-eu', 'b', 'own_transfer'),
    tx('padaria', 'b'),
    tx('oculta', 'c'),
  ],
};

test('spentIn soma só as contas pedidas', () => {
  assert.equal(spentIn(spending, ['a', 'b']), 150.4);
  assert.equal(spentIn(spending, ['a', 'b', 'c']), 155.4);
  assert.equal(spentIn(spending, ['b']), 120.4);
  assert.equal(spentIn(spending, []), 0);
  assert.equal(spentIn(undefined, ['a']), null);
});

test('spentIn arredonda centavos', () => {
  assert.equal(
    spentIn(
      {
        month: '',
        total: 0,
        accounts: [
          { id: 'a', spent: 0.1 },
          { id: 'b', spent: 0.2 },
        ],
        transactions: [],
      },
      ['a', 'b'],
    ),
    0.3,
  );
});

test('notSpendingLabel', () => {
  assert.equal(notSpendingLabel('own_transfer'), 'Entre suas contas');
  assert.equal(notSpendingLabel('investment'), 'Aplicação ou resgate');
  assert.equal(notSpendingLabel('bill_payment'), 'Fatura de cartão');
  assert.equal(notSpendingLabel(null), null);
});

test('spendingView separa o que entrou e o que ficou de fora, só das contas do Resumo', () => {
  const v = spendingView(spending, ['a', 'b']);
  assert.equal(v.total, 150.4);
  assert.deepEqual(
    v.byAccount.map((a) => a.id),
    ['b', 'a'],
  );
  assert.deepEqual(
    v.counted.map((t) => t.id),
    ['mercado', 'padaria'],
  );
  assert.deepEqual(
    v.excluded.map((t) => t.id),
    ['pix-eu'],
  );
});
