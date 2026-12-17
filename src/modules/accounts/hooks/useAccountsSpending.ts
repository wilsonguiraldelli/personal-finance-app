import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/common/api/keys';
import { getDatabase } from '@/common/db/db';
import { toAccountTransaction } from '@/common/db/mappers';
import { bankOutflows, spentByAccount } from '@/common/db/transactions';
import { round2 } from '@/common/helpers/math';
import type { AccountsSpending } from '@/common/types/api';
import { monthRange } from '@/common/utils/dates';

async function loadSpending(month: string): Promise<AccountsSpending> {
  const db = await getDatabase();
  const { from, to } = monthRange(month);
  const spent = await spentByAccount(db, from, to);
  const outs = await bankOutflows(db, from, to);
  return {
    month,
    total: round2(spent.reduce((s, a) => s + a.spent, 0)),
    accounts: spent.map((a) => ({ id: a.accountId, spent: a.spent })),
    transactions: outs.map((t) => ({ ...toAccountTransaction(t), accountId: t.accountId })),
  };
}

// O que saiu de cada conta no mês (AAAA-MM), sem transferências entre suas contas,
// aplicações e pagamento de fatura de cartão conectado.
export function useAccountsSpending(month: string) {
  return useQuery({
    queryKey: queryKeys.accountsSpending(month),
    queryFn: () => loadSpending(month),
    placeholderData: keepPreviousData,
    enabled: !!month,
  });
}
