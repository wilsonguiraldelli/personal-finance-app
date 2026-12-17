import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatBRL, formatBRLShort, parseMoney } from './money.ts';

test('formatBRL formata em reais', () => {
  assert.equal(formatBRL(3874.12), 'R$ 3.874,12');
  assert.equal(formatBRL(0), 'R$ 0,00');
  assert.equal(formatBRL(1234567.891), 'R$ 1.234.567,89');
  assert.equal(formatBRL(-50.5), '-R$ 50,50');
});

test('formatBRL esconde valores', () => {
  assert.equal(formatBRL(10, true), 'R$ ••••');
});

test('formatBRLShort arredonda para reais', () => {
  assert.equal(formatBRLShort(3874.9), 'R$ 3.875');
  assert.equal(formatBRLShort(0), 'R$ 0');
  assert.equal(formatBRLShort(12, true), 'R$ ••••');
});

test('parseMoney entende o formato brasileiro', () => {
  assert.equal(parseMoney('12.000'), 12000);
  assert.equal(parseMoney('1.234,56'), 1234.56);
  assert.equal(parseMoney('R$ 8.000,00'), 8000);
  assert.equal(parseMoney('950,5'), 950.5);
  assert.equal(parseMoney(' 7000 '), 7000);
});

test('parseMoney recusa valores inválidos', () => {
  assert.equal(parseMoney('abc'), null);
  assert.equal(parseMoney('0'), null);
  assert.equal(parseMoney('-5'), null);
  assert.equal(parseMoney(''), null);
  assert.equal(parseMoney('1,2,3'), null);
});
