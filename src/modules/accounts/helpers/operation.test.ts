import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { AccountTransaction } from '@/common/types/api';

import { operationDetails, operationKind } from './operation.ts';

const base: AccountTransaction = {
  id: 't1',
  date: '2026-12-10',
  description: 'PIX ENVIADO',
  amount: -150,
  category: 'Transferências',
  inflow: false,
  pending: false,
  descriptionRaw: null,
  balance: null,
  operationType: null,
  payment: null,
  notSpending: null,
};

test('operationKind traduz a forma de pagamento', () => {
  assert.equal(
    operationKind({ ...base, payment: { method: 'PIX', reference: null, reason: null, counterparty: null } }),
    'Pix',
  );
  assert.equal(operationKind({ ...base, operationType: 'TARIFA_SERVICOS_AVULSOS' }), 'Tarifa');
  assert.equal(operationKind(base), null);
});

test('operationDetails de um Pix enviado com tudo preenchido', () => {
  const rows = operationDetails(
    {
      ...base,
      descriptionRaw: 'PIX ENVIADO LOJA X 10/12',
      balance: 850.5,
      payment: {
        method: 'PIX',
        reference: 'E123',
        reason: 'aluguel',
        counterparty: {
          name: 'Loja X',
          documentType: 'CNPJ',
          document: '12345678000199',
          bank: '260',
          branch: '0001',
          account: '12345-6',
        },
      },
    },
    'Bradesco',
    false,
  );
  assert.deepEqual(
    rows.map((r) => `${r.label}: ${r.value}`),
    [
      'Data: 10/12/2026',
      'Tipo: Pix',
      'Para: Loja X',
      'Documento: CNPJ 12.345.678/0001-99',
      'Banco: Nubank',
      'Agência e conta: 0001 · 12345-6',
      'Motivo: aluguel',
      'Categoria: Transferências',
      'Conta: Bradesco',
      'Situação: Lançada',
      'Saldo depois: R$ 850,50',
      'Identificador: E123',
      'Descrição no banco: PIX ENVIADO LOJA X 10/12',
    ],
  );
});

test('operationDetails de uma entrada simples só com o básico', () => {
  const rows = operationDetails(
    { ...base, inflow: true, amount: 10, pending: true, category: 'Sem categoria' },
    'Nubank',
    true,
  );
  assert.deepEqual(
    rows.map((r) => r.label),
    ['Data', 'Conta', 'Situação'],
  );
  assert.equal(rows[2]?.value, 'Pendente');
});

test('operationDetails avisa quando a operação não entra nos gastos', () => {
  const rows = operationDetails({ ...base, notSpending: 'own_transfer' }, 'Bradesco', false);
  const row = rows.find((r) => r.label === 'Gastos do mês');
  assert.equal(row?.value, 'Não entra · Entre suas contas');
  assert.equal(rows[rows.indexOf(row!) + 1]?.label, 'Conta');
});
