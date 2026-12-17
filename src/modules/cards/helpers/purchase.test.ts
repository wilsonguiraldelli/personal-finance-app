import assert from 'node:assert/strict';
import { test } from 'node:test';

import { card, tx } from './fixtures.ts';
import { formatCnpj, purchaseDetails } from './purchase.ts';

const c6 = card({
  id: 'c6',
  name: 'BANDEIRADO',
  number: '7693',
  institution: { name: 'C6 Bank', imageUrl: null, color: null },
});

test('purchaseDetails de uma compra parcelada de adicional', () => {
  const rows = purchaseDetails(
    tx({
      id: 't1',
      date: '2026-12-10',
      amount: 100,
      category: 'Restaurantes',
      installment: { number: 2, total: 10 },
      purchaseDate: '2026-10-10',
      purchaseTotal: 1000,
      cardLast4: '0397',
      isMine: false,
      pending: true,
      merchantName: 'Bom Preço',
      merchantCnpj: '12345678000199',
    }),
    c6,
    false,
  );
  assert.deepEqual(rows, [
    { label: 'Data da compra', value: '10/10/2026' },
    { label: 'Lançada em', value: '10/12/2026' },
    { label: 'Parcela', value: '2 de 10' },
    { label: 'Valor total da compra', value: 'R$ 1.000,00' },
    { label: 'Categoria', value: 'Restaurantes' },
    { label: 'Cartão', value: 'C6 Bank · BANDEIRADO' },
    { label: 'Final do cartão', value: '•• 0397 (adicional)' },
    { label: 'Situação', value: 'Pendente' },
    { label: 'Estabelecimento', value: 'Bom Preço' },
    { label: 'CNPJ', value: '12.345.678/0001-99' },
  ]);
});

test('purchaseDetails de uma compra simples omite o que não existe', () => {
  const rows = purchaseDetails(tx({ id: 't2', date: '2026-12-10', amount: 30 }), c6, true);
  assert.deepEqual(rows, [
    { label: 'Data da compra', value: '10/12/2026' },
    { label: 'Categoria', value: 'Compras' },
    { label: 'Cartão', value: 'C6 Bank · BANDEIRADO' },
    { label: 'Situação', value: 'Lançada' },
  ]);
});

test('formatCnpj', () => {
  assert.equal(formatCnpj('12345678000199'), '12.345.678/0001-99');
  assert.equal(formatCnpj('123'), '123');
});
