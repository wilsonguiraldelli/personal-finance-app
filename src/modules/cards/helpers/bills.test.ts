import assert from 'node:assert/strict';
import { test } from 'node:test';

import { availableMonths, defaultMonth, monthBills, monthTotals } from './bills.ts';
import { bill, card } from './fixtures.ts';

const nubank = card({
  id: 'nu',
  bills: [
    bill({ id: 'n11', refMonth: '2026-11', amount: 900, dueDate: '2026-12-08', status: 'past' }),
    bill({ id: 'open', refMonth: '2026-12', amount: 1000, dueDate: '2027-01-08' }),
  ],
});
const c6 = card({
  id: 'c6',
  filterApplies: true,
  bills: [
    bill({ id: 'b1', refMonth: '2026-12', amount: 1000, mine: 500, dueDate: '2027-01-12', status: 'closed' }),
  ],
});
const bradesco = card({ id: 'br', bills: [bill({ id: 'x', refMonth: '2026-10', amount: 50 })] });

test('availableMonths ordena sem repetir e fica nos últimos 12', () => {
  assert.deepEqual(availableMonths([nubank, c6, bradesco]), ['2026-10', '2026-11', '2026-12']);
  const many = card({
    id: 'm',
    bills: Array.from({ length: 15 }, (_, i) =>
      bill({ id: String(i), refMonth: `2026-${String(i + 1).padStart(2, '0')}` }),
    ),
  });
  const months = availableMonths([many]);
  assert.equal(months.length, 12);
  assert.equal(months[0], '2026-04');
});

test('defaultMonth prefere o mês atual', () => {
  const today = new Date(2026, 11, 16);
  assert.equal(defaultMonth(['2026-11', '2026-12', '2027-01'], today), '2026-12');
  assert.equal(defaultMonth(['2026-10', '2026-11', '2027-02'], today), '2026-11');
  assert.equal(defaultMonth(['2027-02', '2027-03'], today), '2027-02');
  assert.equal(defaultMonth([], today), '2026-12');
});

test('monthBills: cartão sem fatura no mês aparece com 0', () => {
  const rows = monthBills([nubank, c6, bradesco], '2026-12');
  assert.deepEqual(
    rows.map((r) => [r.card.id, r.bill?.id ?? null, r.mine, r.total]),
    [
      ['nu', 'open', 1000, 1000],
      ['c6', 'b1', 500, 1000],
      ['br', null, 0, 0],
    ],
  );
});

test('monthTotals soma mine e total separados e acha os vencimentos', () => {
  const t = monthTotals(monthBills([nubank, c6, bradesco], '2026-12'));
  assert.deepEqual(t, { mine: 1500, total: 2000, firstDue: '2027-01-08', lastDue: '2027-01-12', count: 2 });
});

test('monthTotals sem faturas', () => {
  assert.deepEqual(monthTotals(monthBills([bradesco], '2026-12')), {
    mine: 0,
    total: 0,
    firstDue: null,
    lastDue: null,
    count: 0,
  });
});
