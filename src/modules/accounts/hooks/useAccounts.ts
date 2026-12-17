import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/common/api/keys';
import { listAccounts } from '@/common/db/accounts';
import { listConnections } from '@/common/db/connections';
import { getDatabase } from '@/common/db/db';
import { toBankAccount, toConnection } from '@/common/db/mappers';
import { round2 } from '@/common/helpers/math';
import type { AccountsOverview } from '@/common/types/api';

async function loadOverview(): Promise<AccountsOverview> {
  const db = await getDatabase();
  const accounts = (await listAccounts(db, 'bank')).map(toBankAccount);
  const connections = (await listConnections(db)).map(toConnection);
  return { total: round2(accounts.reduce((s, a) => s + a.balance, 0)), accounts, connections };
}

// Contas bancárias, saldo total e conexões (bancos ligados na Pluggy), do SQLite.
export function useAccounts() {
  return useQuery({ queryKey: queryKeys.accounts, queryFn: loadOverview });
}
