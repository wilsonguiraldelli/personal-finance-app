import assert from 'node:assert/strict';
import { test } from 'node:test';

import { limitHint, limitStatus, limitSettingKey } from './limit.ts';

test('sem limite definido', () => {
  assert.deepEqual(limitStatus(null, 100, 10), { kind: 'unset' });
  assert.deepEqual(limitStatus(0, 100, 10), { kind: 'unset' });
});

test('dentro do limite', () => {
  assert.deepEqual(limitStatus(1000, 500, 10), { kind: 'ok', remaining: 500, pct: 0.5, perDay: 50 });
});

test('acima de 75% vira aviso', () => {
  assert.equal(limitStatus(1000, 760, 10).kind, 'warning');
  assert.equal(limitStatus(1000, 750, 10).kind, 'ok');
});

test('acima do limite', () => {
  assert.deepEqual(limitStatus(1000, 1200, 10), { kind: 'over', remaining: -200, pct: 1.2, perDay: null });
});

test('mês encerrado não tem valor por dia', () => {
  const s = limitStatus(1000, 500, 0);
  assert.equal(s.kind === 'unset' ? 'x' : s.perDay, null);
});

test('dica do formulário', () => {
  assert.equal(
    limitHint(12000, 8000, 16, '31/12'),
    'Com esse limite, sobram R$ 4.000,00, cerca de R$ 250,00 por dia até 31/12.',
  );
  assert.equal(
    limitHint(5000, 8000, 16, '31/12'),
    'Você já gastou R$ 8.000,00 este mês, acima desse limite.',
  );
  assert.equal(limitHint(null, 8000, 16, '31/12'), 'O app avisa quando você passar de 75% do limite.');
  assert.equal(limitHint(1000, null, 16, '31/12'), 'O app avisa quando você passar de 75% do limite.');
});

test('limite dos cartões fica na chave antiga; contas têm chave própria', () => {
  assert.equal(limitSettingKey('cards'), 'spending_limit');
  assert.equal(limitSettingKey('accounts'), 'accounts_spending_limit');
});
