import assert from 'node:assert/strict';
import { test } from 'node:test';

import { decodeSync } from './decodeSync.ts';
import { sampleSync } from './sample.ts';

test('decodeSync converte a resposta nas linhas do SQLite', () => {
  const r = decodeSync(sampleSync());
  assert.equal(r.from, '2026-06-01');
  assert.equal(r.rulesVersion, 1);
  assert.equal(r.syncedAt, '2026-12-17T12:00:00Z');
  assert.equal(r.connections[0]?.name, 'C6 Bank');
  const [acc, cc] = r.accounts;
  assert.equal(acc?.kind, 'bank');
  assert.equal(acc?.filterApplies, false);
  assert.equal(cc?.kind, 'card');
  assert.equal(cc?.filterApplies, true);
  assert.equal(cc?.creditLimit, 5000);
  assert.equal(r.bills[0]?.status, 'OPEN');
  assert.equal(r.bills[1]?.mine, null, 'null fica null: o upsert mantém o antigo');
  const [t1, p1] = r.transactions;
  assert.equal(t1?.installmentNumber, 2);
  assert.equal(t1?.installmentTotal, 10);
  assert.equal(t1?.billId, 'cc:open');
  assert.equal(t1?.spendAmount, 200);
  assert.equal(t1?.categoryName, 'Supermercado');
  assert.equal(p1?.pending, true);
  assert.equal(p1?.notSpending, 'own_transfer');
  assert.equal(p1?.cpName, 'João');
  assert.equal(p1?.paymentMethod, 'PIX');
  assert.equal(p1?.balanceAfter, 950.5);
});

test('decodeSync recusa resposta sem objeto', () => {
  assert.throws(() => decodeSync(null));
});
