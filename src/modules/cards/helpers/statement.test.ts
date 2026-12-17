import assert from 'node:assert/strict';
import { test } from 'node:test';

import { tx } from './fixtures.ts';
import { additionalBadge, groupByDay, installmentLabel } from './statement.ts';

const txs = [
  tx({ id: 'a', date: '2026-12-14', amount: 30 }),
  tx({ id: 'b', date: '2026-12-15', amount: 500, isMine: false, cardLast4: '9999' }),
  tx({ id: 'c', date: '2026-12-13', amount: 300 }),
  tx({ id: 'd', date: '2026-12-16', amount: -150, inflow: true }),
  tx({ id: 'e', date: '2026-12-12', amount: 120 }),
];

test('groupByDay agrupa e soma', () => {
  const days = groupByDay(txs);
  assert.deepEqual(
    days.map((d) => [d.day, d.total]),
    [
      ['2026-12-16', -150],
      ['2026-12-15', 500],
      ['2026-12-14', 30],
      ['2026-12-13', 300],
      ['2026-12-12', 120],
    ],
  );
});

test('etiquetas', () => {
  assert.equal(installmentLabel({ number: 2, total: 10 }), 'Parcela 2/10');
  assert.equal(installmentLabel(null), undefined);
  assert.equal(additionalBadge(tx({ id: 'x', isMine: false, cardLast4: '1234' })), 'Adicional •• 1234');
  assert.equal(additionalBadge(tx({ id: 'y', isMine: false })), 'Adicional');
  assert.equal(additionalBadge(tx({ id: 'z' })), undefined);
});
