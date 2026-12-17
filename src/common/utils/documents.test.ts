import assert from 'node:assert/strict';
import { test } from 'node:test';

import { bankName, formatCnpj, formatDocument, maskCpf } from './documents.ts';

test('formatCnpj', () => {
  assert.equal(formatCnpj('12345678000199'), '12.345.678/0001-99');
  assert.equal(formatCnpj('123'), '123');
});

test('maskCpf mostra só o miolo, como nos comprovantes', () => {
  assert.equal(maskCpf('12345678901'), '***.456.789-**');
  assert.equal(maskCpf('***.456.789-**'), '***.456.789-**');
  assert.equal(maskCpf('123'), '123');
});

test('formatDocument escolhe pelo tipo ou pelo tamanho', () => {
  assert.equal(formatDocument('CNPJ', '12345678000199'), 'CNPJ 12.345.678/0001-99');
  assert.equal(formatDocument('CPF', '12345678901'), 'CPF ***.456.789-**');
  assert.equal(formatDocument(null, '12345678000199'), 'CNPJ 12.345.678/0001-99');
  assert.equal(formatDocument(null, 'X1'), 'X1');
});

test('bankName pelo código COMPE', () => {
  assert.equal(bankName('260'), 'Nubank');
  assert.equal(bankName('1'), 'Banco do Brasil');
  assert.equal(bankName('999'), 'Banco 999');
});
