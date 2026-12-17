import assert from 'node:assert/strict';
import { test } from 'node:test';

import { additionalTotals, categoryTotals, splitByHolder } from './additionals.ts';
import { tx } from './fixtures.ts';

const txs = [
  tx({ id: 'm1', date: '2026-12-10', amount: 100, cardLast4: '5623' }),
  tx({ id: 'a1', date: '2026-12-12', amount: 40, cardLast4: '0397', isMine: false }),
  tx({ id: 'm2', date: '2026-12-11', amount: 60, cardLast4: '6071' }),
  tx({ id: 'b1', date: '2026-12-09', amount: 25, cardLast4: '7693', isMine: false }),
  tx({ id: 'a2', date: '2026-12-13', amount: 60, cardLast4: '0397', isMine: false }),
  tx({ id: 'a3', date: '2026-12-14', amount: -10, cardLast4: '0397', isMine: false, inflow: true }),
];

test('splitByHolder: seus cartões primeiro, depois cada adicional pelo maior gasto', () => {
  const groups = splitByHolder(txs);
  assert.deepEqual(
    groups.map((g) => [g.key, g.title, g.total, g.items.map((t) => t.id)]),
    [
      ['mine', 'Seus cartões', 160, ['m2', 'm1']],
      ['0397', 'Adicional •• 0397', 90, ['a3', 'a2', 'a1']],
      ['7693', 'Adicional •• 7693', 25, ['b1']],
    ],
  );
});

test('splitByHolder: adicional sem final vira um grupo só', () => {
  const groups = splitByHolder([tx({ id: 'x', amount: 5, isMine: false })]);
  assert.deepEqual(
    groups.map((g) => [g.key, g.title]),
    [['other', 'Adicional']],
  );
});

test('additionalTotals: só os adicionais, para o resumo do cartão', () => {
  assert.deepEqual(additionalTotals(txs), [
    { key: '0397', label: '•• 0397', total: 90 },
    { key: '7693', label: '•• 7693', total: 25 },
  ]);
  assert.deepEqual(additionalTotals([tx({ id: 'm', amount: 1 })]), []);
});

test('categoryTotals: soma pela categoria raiz com o nome em português, ignora estornos', () => {
  const cats = categoryTotals([
    tx({
      id: 'c1',
      amount: 30,
      category: 'Restaurantes',
      categoryGroup: '08000000',
      categoryGroupName: 'Alimentação',
    }),
    tx({
      id: 'c2',
      amount: 10,
      category: 'Mercado',
      categoryGroup: '08000000',
      categoryGroupName: 'Alimentação',
    }),
    tx({ id: 'c3', amount: 60, category: 'Roupas', categoryGroup: '', categoryGroupName: '' }),
    tx({ id: 'c4', amount: -5, category: 'Roupas', inflow: true }),
  ]);
  assert.deepEqual(cats, [
    { id: 'Roupas', name: 'Roupas', amount: 60, share: 0.6 },
    { id: '08000000', name: 'Alimentação', amount: 40, share: 0.4 },
  ]);
});

test('categoryTotals: sem compras, lista vazia', () => {
  assert.deepEqual(categoryTotals([]), []);
});
