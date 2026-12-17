import { useMemo } from 'react';

import { useLooks } from '@/common/db/useDisplayPrefs';
import { homeAccounts, visibleOnHome } from '@/common/helpers/display';
import { round2 } from '@/common/helpers/math';
import { useAccounts } from '@/modules/accounts/hooks/useAccounts';
import { useAccountsSpending } from '@/modules/accounts/hooks/useAccountsSpending';
import { spentIn } from '@/modules/accounts/helpers/spending';
import { monthBills, monthTotals } from '@/modules/cards/helpers/bills';
import { useCards } from '@/modules/cards/hooks/useCards';

export type LimitSpent = {
  cards: number | null; // meus gastos nas faturas do mês
  accounts: number | null; // o que saiu das contas no mês, sem transferências entre elas
  total: number | null; // soma; null enquanto os cartões não chegaram
};

// Gastos que contam para o limite do mês (AAAA-MM), só dos cartões e contas do Resumo.
// Se os gastos das contas falharem, o total fica só com os cartões.
export function useLimitSpent(month: string): LimitSpent & { refetch: () => Promise<unknown> } {
  const cardsQ = useCards();
  const accountsQ = useAccounts();
  const spendingQ = useAccountsSpending(month);
  const looks = useLooks();

  const value = useMemo((): LimitSpent => {
    const cards = cardsQ.data
      ? monthTotals(monthBills(visibleOnHome(cardsQ.data, looks.card), month)).mine
      : null;
    const ids = accountsQ.data ? homeAccounts(accountsQ.data, looks.account).accounts.map((a) => a.id) : [];
    const accounts = accountsQ.data ? spentIn(spendingQ.data, ids) : null;
    const total = cards == null ? null : round2(cards + (accounts ?? 0));
    return { cards, accounts, total };
  }, [cardsQ.data, accountsQ.data, spendingQ.data, looks.card, looks.account, month]);

  return { ...value, refetch: spendingQ.refetch };
}
