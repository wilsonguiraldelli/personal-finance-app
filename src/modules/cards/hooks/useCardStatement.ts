import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/common/api/keys';
import { getAccount } from '@/common/db/accounts';
import { billsOfCard, getBill } from '@/common/db/bills';
import { getDatabase } from '@/common/db/db';
import { toBill, toCard, toCardStatement } from '@/common/db/mappers';
import { categoryTotals, txOfBill } from '@/common/db/transactions';
import type { CardStatement } from '@/common/types/api';

// Id da fatura no SQLite. Vazio ou "open" = fatura aberta ("<cardId>:open").
export function billKey(cardId: string, billId: string): string {
  return !billId || billId === 'open' ? `${cardId}:open` : billId;
}

async function loadStatement(id: string, billId: string): Promise<CardStatement> {
  const db = await getDatabase();
  const acc = await getAccount(db, id);
  const bill = await getBill(db, billKey(id, billId));
  if (!acc || !bill) throw new Error('Esta fatura não está mais nos seus dados. Puxe para atualizar.');
  const card = toCard(acc, await billsOfCard(db, id));
  return toCardStatement(card, toBill(bill), await txOfBill(db, bill.id), await categoryTotals(db, bill.id));
}

// Fatura de um cartão. billId vazio = fatura aberta.
export function useCardStatement(id: string, billId: string) {
  return useQuery({
    queryKey: queryKeys.cardStatement(id, billKey(id, billId)),
    queryFn: () => loadStatement(id, billId),
    placeholderData: keepPreviousData,
    enabled: !!id,
  });
}
