import assert from 'node:assert/strict';
import { test } from 'node:test';

import { planSync } from './plan.ts';

const today = new Date(2026, 11, 17, 10, 0);
const state = { lastSyncedAt: '2026-12-17T09:00:00Z', oldestDate: '2026-06-01', rulesVersion: 1 };

test('primeira sync: dia 1 de 6 meses atrás, completa', () => {
  assert.deepEqual(planSync(null, today, null), { from: '2026-06-01', full: true });
});

test('sync seguinte: dia 1 do mês anterior', () => {
  assert.deepEqual(planSync(state, today, null), { from: '2026-11-01', full: false });
});

test('forçada: completa mesmo com estado', () => {
  assert.deepEqual(planSync(state, today, 'full'), { from: '2026-06-01', full: true });
});

test('virada do ano', () => {
  assert.deepEqual(planSync(state, new Date(2027, 0, 5), null), { from: '2026-12-01', full: false });
  assert.deepEqual(planSync(null, new Date(2027, 0, 5), null), { from: '2026-07-01', full: true });
});
