import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/common/api/keys';
import { getAccount } from '@/common/db/accounts';
import { getDatabase } from '@/common/db/db';
import { toAccountStatement, toBankAccount } from '@/common/db/mappers';
import { txOfAccount } from '@/common/db/transactions';
import type { AccountStatement } from '@/common/types/api';
import { monthRange } from '@/common/utils/dates';

async function loadStatement(id: string, month: string): Promise<AccountStatement> {
  const db = await getDatabase();
  const acc = await getAccount(db, id);
  if (!acc) throw new Error('Esta conta não está mais nos seus dados. Puxe para atualizar.');
  const { from, to } = monthRange(month);
  return toAccountStatement(toBankAccount(acc), month, await txOfAccount(db, id, from, to));
}

// Extrato de uma conta no mês (AAAA-MM).
export function useAccountStatement(id: string, month: string) {
  return useQuery({
    queryKey: queryKeys.accountStatement(id, month),
    queryFn: () => loadStatement(id, month),
    placeholderData: keepPreviousData,
    enabled: !!id,
  });
}
