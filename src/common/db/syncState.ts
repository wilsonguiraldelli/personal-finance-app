// Quando foi a última sync, desde que data há dados e com que versão das regras. Arquivo puro.
import type { Db } from './types.ts';

export type SyncState = { lastSyncedAt: string; oldestDate: string; rulesVersion: number };

export function getSyncState(db: Db): Promise<SyncState | null> {
  return db.getFirstAsync<SyncState>(
    `SELECT last_synced_at AS lastSyncedAt, oldest_date AS oldestDate, rules_version AS rulesVersion
     FROM sync_state WHERE id = 1`,
  );
}

export async function setSyncState(db: Db, s: SyncState): Promise<void> {
  await db.runAsync(
    `INSERT INTO sync_state (id, last_synced_at, oldest_date, rules_version) VALUES (1, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET last_synced_at = excluded.last_synced_at,
       oldest_date = excluded.oldest_date, rules_version = excluded.rules_version`,
    s.lastSyncedAt,
    s.oldestDate,
    s.rulesVersion,
  );
}

// Apaga tudo o que veio da sync (troca de credenciais ou regras novas). Preferências ficam.
export async function clearFinanceData(db: Db): Promise<void> {
  await db.execAsync(
    'DELETE FROM transactions; DELETE FROM bills; DELETE FROM accounts; DELETE FROM connections; DELETE FROM sync_state;',
  );
}
