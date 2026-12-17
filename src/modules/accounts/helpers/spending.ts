// Gastos das contas no mês, sem transferências entre suas contas. Arquivo puro.
import type { AccountsSpending, NotSpending, SpendingTransaction } from '@/common/types/api';

import { round2 } from '../../../common/helpers/math.ts';

// Soma o que saiu das contas indicadas (as do Resumo); null enquanto os gastos não chegaram.
export function spentIn(
  spending: AccountsSpending | undefined,
  accountIds: readonly string[],
): number | null {
  if (!spending) return null;
  const ids = new Set(accountIds);
  return round2(spending.accounts.reduce((sum, a) => (ids.has(a.id) ? sum + a.spent : sum), 0));
}

const LABELS: Record<NotSpending, string> = {
  own_transfer: 'Entre suas contas',
  investment: 'Aplicação ou resgate',
  bill_payment: 'Fatura de cartão',
  additional: 'Cartão adicional',
};

// Etiqueta do extrato para o que não entra nos gastos do mês.
export function notSpendingLabel(kind: NotSpending | null): string | null {
  return kind ? LABELS[kind] : null;
}

export type SpendingView = {
  total: number;
  byAccount: { id: string; spent: number }[]; // maior primeiro
  counted: SpendingTransaction[]; // entraram no total
  excluded: SpendingTransaction[]; // ficaram de fora (transferência entre contas, aplicação, fatura)
};

// Página "Saiu das contas": só as contas indicadas (as do Resumo).
export function spendingView(spending: AccountsSpending, accountIds: readonly string[]): SpendingView {
  const ids = new Set(accountIds);
  const txs = spending.transactions.filter((t) => ids.has(t.accountId));
  const byAccount = spending.accounts.filter((a) => ids.has(a.id)).sort((a, b) => b.spent - a.spent);
  return {
    total: spentIn(spending, accountIds) ?? 0,
    byAccount,
    counted: txs.filter((t) => t.notSpending == null),
    excluded: txs.filter((t) => t.notSpending != null),
  };
}
