import assert from 'node:assert/strict';
import { test } from 'node:test';

import { monthBills } from '../../cards/helpers/bills.ts';
import { bill, card } from '../../cards/helpers/fixtures.ts';
import { cardLook } from '../../../common/helpers/display.ts';
import type { Card } from '../../../common/types/api.ts';
import { greeting, heroFor, limitDaysLeft, miniOrder, purchasesTitle } from './hero.ts';

const nubank = card({
  id: 'nu',
  number: '5555 **** **** 1234',
  institution: { name: 'Nubank', imageUrl: 'https://x/nu.png', color: null },
  bills: [bill({ id: 'open', refMonth: '2026-12', amount: 1000, dueDate: '2027-01-08', status: 'open' })],
});
const c6 = card({
  id: 'c6',
  number: '7710',
  institution: { name: 'C6 Bank', imageUrl: null, color: null },
  bills: [
    bill({ id: 'b1', refMonth: '2026-12', amount: 1000, mine: 500, dueDate: '2027-01-12', status: 'closed' }),
  ],
});
const porto = card({ id: 'po', institution: { name: 'Porto Bank', imageUrl: null, color: null } });
const rows = monthBills([nubank, c6, porto], '2026-12');

test('heroFor todas', () => {
  const h = heroFor('all', rows, '2026-12');
  assert.equal(h.kicker, 'Total das faturas de dezembro');
  assert.equal(h.amount, 1500);
  assert.equal(h.left, '3 cartões');
  assert.equal(h.right, 'vencem 08 a 12/01');
  assert.equal(h.dots.length, 3);
  assert.equal(h.cardId, null);
  assert.equal(h.pill, null);
});

test('heroFor cartão selecionado', () => {
  const h = heroFor('nu', rows, '2026-12');
  assert.equal(h.kicker, 'Fatura de dezembro');
  assert.equal(h.left, '•••• 1234');
  assert.equal(h.right, 'vence 08/01');
  assert.equal(h.pill, 'Aberta');
  assert.equal(h.amount, 1000);
  assert.equal(h.imageUrl, 'https://x/nu.png');
  assert.equal(h.billId, 'open');
});

test('heroFor usa meus gastos e trata cartão sem fatura', () => {
  assert.equal(heroFor('c6', rows, '2026-12').amount, 500);
  const p = heroFor('po', rows, '2026-12');
  assert.equal(p.amount, 0);
  assert.equal(p.right, 'sem fatura');
  assert.equal(p.pill, null);
});

test('heroFor com cartão que sumiu volta para todas', () => {
  assert.equal(heroFor('x', rows, '2026-12').cardId, null);
});

test('miniOrder: o selecionado sai e "Todas" entra no começo', () => {
  assert.deepEqual(miniOrder('all', rows), ['nu', 'c6', 'po']);
  assert.deepEqual(miniOrder('c6', rows), ['all', 'nu', 'po']);
});

test('textos do Resumo', () => {
  assert.equal(greeting(new Date(2026, 11, 16, 9)), 'Bom dia');
  assert.equal(greeting(new Date(2026, 11, 16, 15)), 'Boa tarde');
  assert.equal(greeting(new Date(2026, 11, 16, 20)), 'Boa noite');
  assert.equal(purchasesTitle('all', rows), 'Gastos do mês');
  assert.equal(purchasesTitle('c6', rows), 'Compras no C6 Bank');
});

test('dias para o limite', () => {
  const today = new Date(2026, 11, 16);
  assert.equal(limitDaysLeft('2026-12', today), 16);
  assert.equal(limitDaysLeft('2026-11', today), 0);
  assert.equal(limitDaysLeft('2027-02', today), 28);
});

test('heroFor e purchasesTitle usam o nome e a cor personalizados', () => {
  const look = (c: Card) =>
    cardLook(
      c,
      c.id === 'nu'
        ? { id: 'nu', kind: 'card', name: 'Roxinho', color: '#0F9D58', hidden: false }
        : undefined,
    );
  const h = heroFor('nu', rows, '2026-12', look);
  assert.equal(h.name, 'Roxinho');
  assert.equal(h.style.dot, '#0F9D58');
  assert.equal(h.imageUrl, null);
  assert.equal(heroFor('all', rows, '2026-12', look).dots[0], '#0F9D58');
  assert.equal(purchasesTitle('nu', rows, look), 'Compras no Roxinho');
});
