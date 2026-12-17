import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/common/api/keys';
import { listAccounts } from '@/common/db/accounts';
import { billsOfCard } from '@/common/db/bills';
import { getDatabase } from '@/common/db/db';
import { toCard } from '@/common/db/mappers';
import type { Card } from '@/common/types/api';

async function loadCards(): Promise<Card[]> {
  const db = await getDatabase();
  const cards = await listAccounts(db, 'card');
  return Promise.all(cards.map(async (c) => toCard(c, await billsOfCard(db, c.id))));
}

// Cartões com as faturas (total e "meus gastos"), do SQLite da sincronização.
export function useCards() {
  return useQuery({ queryKey: queryKeys.cards, queryFn: loadCards });
}
