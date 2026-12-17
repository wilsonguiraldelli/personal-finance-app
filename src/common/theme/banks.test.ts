import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ALL_CARDS_STYLE, bankKey, bankStyle } from './banks.ts';

test('bankKey reconhece os bancos', () => {
  assert.equal(bankKey('Nubank'), 'nubank');
  assert.equal(bankKey('Nu Pagamentos'), 'nubank');
  assert.equal(bankKey('C6 Bank'), 'c6');
  assert.equal(bankKey('Bradesco Cartões'), 'bradesco');
  assert.equal(bankKey('Porto Bank'), 'porto');
  assert.equal(bankKey('Porto Seguro'), 'porto');
  assert.equal(bankKey('Itaú'), 'other');
});

test('bankStyle tem três cores e o nome do banco desconhecido', () => {
  assert.deepEqual(bankStyle('nubank').gradient, ['#a442ec', '#820ad1', '#5a0793']);
  assert.equal(bankStyle('other', 'Itaú').wordmark, 'Itaú');
  assert.equal(ALL_CARDS_STYLE.wmColor, '#e3c172');
});
