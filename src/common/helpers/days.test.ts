import assert from 'node:assert/strict';
import { test } from 'node:test';

import { groupByDay } from './days.ts';

const t = (id: string, date: string, amount: number, inflow = false) => ({ id, date, amount, inflow });

test('agrupa por dia e soma (entradas abatem)', () => {
  const days = groupByDay([
    t('a', '2026-12-14T10:00:00Z', 100),
    t('b', '2026-12-14', 50),
    t('c', '2026-12-13', 30),
    t('d', '2026-12-13', -10, true),
  ]);
  assert.deepEqual(
    days.map((d) => [d.day, d.total, d.items.map((x) => x.id)]),
    [
      ['2026-12-14', 150, ['a', 'b']],
      ['2026-12-13', 20, ['c', 'd']],
    ],
  );
});

test('ordena do dia mais novo para o mais antigo', () => {
  const days = groupByDay([t('a', '2026-12-01', 1), t('b', '2026-12-05', 1), t('c', '2026-12-01', 2)]);
  assert.deepEqual(
    days.map((d) => d.day),
    ['2026-12-05', '2026-12-01'],
  );
});
