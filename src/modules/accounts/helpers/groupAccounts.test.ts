import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { BankAccount } from '@/common/types/api';

import { groupAccounts, subtypeLabel } from './groupAccounts.ts';

const acc = (id: string, subtype: string): BankAccount => ({
  id,
  name: id,
  number: '',
  subtype,
  balance: 0,
  institution: { name: 'Banco', imageUrl: null, color: null },
});

test('agrupa na ordem Conta corrente, Poupança, Outras', () => {
  const groups = groupAccounts([
    acc('p', 'SAVINGS_ACCOUNT'),
    acc('x', 'OTHER'),
    acc('c1', 'CHECKING_ACCOUNT'),
    acc('c2', 'CHECKING_ACCOUNT'),
  ]);
  assert.deepEqual(
    groups.map((g) => [g.title, g.items.map((a) => a.id)]),
    [
      ['Conta corrente', ['c1', 'c2']],
      ['Poupança', ['p']],
      ['Outras', ['x']],
    ],
  );
});

test('grupos vazios ficam de fora', () => {
  const groups = groupAccounts([acc('c', 'CHECKING_ACCOUNT')]);
  assert.deepEqual(
    groups.map((g) => g.title),
    ['Conta corrente'],
  );
  assert.deepEqual(groupAccounts([]), []);
});

test('subtypeLabel', () => {
  assert.equal(subtypeLabel('SAVINGS_ACCOUNT'), 'Poupança');
  assert.equal(subtypeLabel('XYZ'), 'Conta');
});
