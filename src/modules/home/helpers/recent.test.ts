import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { BankAccount, Card } from '@/common/types/api';

import { tx } from '../../../common/db/fixtures.ts';
import { recentItems } from './recent.ts';

const card = { id: 'c6' } as Card;
const nubank = { id: 'nu' } as BankAccount;

test('recentItems liga cada linha ao cartão ou à conta e usa o valor que conta', () => {
  const items = recentItems(
    [
      tx({ id: 'mercado', kind: 'card', accountId: 'c6', billId: 'b', amount: 300, spendAmount: 300 }),
      tx({ id: 'pix', kind: 'bank', accountId: 'nu', amount: -50, spendAmount: 50 }),
      tx({ id: 'orfa', kind: 'bank', accountId: 'sumiu', amount: -1, spendAmount: 1 }),
    ],
    [card],
    [nubank],
  );
  assert.deepEqual(
    items.map((i) => [i.kind, i.key, i.amount]),
    [
      ['card', 'card-c6-mercado', 300],
      ['account', 'acc-nu-pix', 50],
    ],
  );
  const first = items[0];
  assert.ok(first?.kind === 'card');
  assert.equal(first.p.billId, 'b');
  assert.equal(first.p.card, card);
});
