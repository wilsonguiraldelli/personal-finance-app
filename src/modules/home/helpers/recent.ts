// Lista "Gastos do mês" do Resumo: compras suas nos cartões e o que saiu das contas.
// A seleção e a ordem vêm do SQL (topSpending); aqui só se liga cada linha ao cartão ou à conta. Arquivo puro.
import type { BankAccount, Card, SpendingTransaction } from '@/common/types/api';

import { toAccountTransaction, toCardTransaction } from '../../../common/db/mappers.ts';
import type { TxRow } from '../../../common/db/transactions.ts';
import type { PurchaseWithCard } from '../../cards/helpers/statement.ts';

export type RecentItem =
  | { kind: 'card'; key: string; date: string; amount: number; p: PurchaseWithCard }
  | {
      kind: 'account';
      key: string;
      date: string;
      amount: number;
      t: SpendingTransaction;
      account: BankAccount;
    };

// Linhas de cartões ou contas que não estão nas listas são ignoradas.
export function recentItems(
  rows: readonly TxRow[],
  cards: readonly Card[],
  accounts: readonly BankAccount[],
): RecentItem[] {
  const cardById = new Map(cards.map((c) => [c.id, c]));
  const accById = new Map(accounts.map((a) => [a.id, a]));
  const out: RecentItem[] = [];
  for (const r of rows) {
    const card = cardById.get(r.accountId);
    const account = accById.get(r.accountId);
    if (r.kind === 'card' && card) {
      const p = { ...toCardTransaction(r), card, billId: r.billId ?? '' };
      out.push({ kind: 'card', key: `card-${card.id}-${r.id}`, date: r.date, amount: r.spendAmount, p });
    } else if (r.kind === 'bank' && account) {
      const t = { ...toAccountTransaction(r), accountId: r.accountId };
      out.push({
        kind: 'account',
        key: `acc-${account.id}-${r.id}`,
        date: r.date,
        amount: r.spendAmount,
        t,
        account,
      });
    }
  }
  return out;
}
