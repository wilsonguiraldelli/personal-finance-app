// Grava a resposta do GET /sync numa transação só: ou entra tudo, ou nada muda. Arquivo puro.
import type { SyncResponse } from '../sync/decodeSync.ts';
import { replaceAccounts } from './accounts.ts';
import { upsertBills } from './bills.ts';
import { replaceConnections } from './connections.ts';
import { clearFinanceData, getSyncState, setSyncState } from './syncState.ts';
import { replaceFrom } from './transactions.ts';
import type { Db } from './types.ts';

// full: apaga os dados antes (primeira sync, credenciais novas ou regras novas).
export async function writeSync(db: Db, res: SyncResponse, full: boolean): Promise<void> {
  await db.withTransactionAsync(async () => {
    const prev = full ? null : await getSyncState(db);
    if (full) await clearFinanceData(db);
    await replaceConnections(db, res.connections);
    await replaceAccounts(db, res.accounts, !full);
    await upsertBills(db, res.bills);
    await replaceFrom(db, res.from, res.transactions);
    const oldest = prev && prev.oldestDate < res.from ? prev.oldestDate : res.from;
    await setSyncState(db, {
      lastSyncedAt: res.syncedAt,
      oldestDate: oldest,
      rulesVersion: res.rulesVersion,
    });
  });
}
