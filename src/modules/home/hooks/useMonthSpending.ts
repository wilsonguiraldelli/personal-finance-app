import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/common/api/keys';
import { getDatabase } from '@/common/db/db';
import { topSpending } from '@/common/db/transactions';
import type { BankAccount, Card } from '@/common/types/api';
import { monthRange } from '@/common/utils/dates';
import type { PurchaseMode } from '@/modules/cards/helpers/statement';

import { recentItems } from '../helpers/recent';

const LIMIT = 5;

// "Gastos do mês" do Resumo: as 5 mais recentes ou mais caras entre as compras suas nas faturas
// do mês (cartões) e as saídas que contam das contas. cards/accounts: os que aparecem no Resumo.
export function useMonthSpending(
  month: string,
  mode: PurchaseMode,
  cards: readonly Card[],
  accounts: readonly BankAccount[],
) {
  const cardIds = cards.map((c) => c.id);
  const accountIds = accounts.map((a) => a.id);
  return useQuery({
    queryKey: queryKeys.monthSpending(month, mode, [...cardIds, '|', ...accountIds]),
    queryFn: async () => {
      const db = await getDatabase();
      const rows = await topSpending(db, {
        month,
        mode,
        cardIds,
        accountIds,
        limit: LIMIT,
        ...monthRange(month),
      });
      return recentItems(rows, cards, accounts);
    },
    placeholderData: keepPreviousData,
    enabled: !!month,
  });
}
