import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { DB_KEY, queryKeys } from '@/common/api/keys';
import { getDatabase } from '@/common/db/db';
import { getSyncState } from '@/common/db/syncState';
import { useCredentials } from '@/common/security/useCredentials';

import type { SyncOptions } from './syncService';
import { getSyncSnapshot, runSync, subscribeSync, type SyncStatus } from './syncStore';

// Ao voltar para o app, sincroniza de novo se a última foi há mais que isso.
const STALE_MS = 5 * 60 * 1000;
// Ao abrir: logo depois de "Testar e salvar" (que já fez a sync completa), não repete.
const JUST_SYNCED_MS = 60 * 1000;

export type SyncHandle = {
  status: SyncStatus;
  error: string | null;
  lastSyncedAt: string | null;
  hasData: boolean;
  syncNow: (opts?: SyncOptions) => Promise<void>;
};

async function lastSyncedMs(): Promise<number> {
  const s = await getSyncState(await getDatabase());
  return s ? Date.parse(s.lastSyncedAt) : 0;
}

// Sincroniza ao abrir, ao voltar depois de 5 min e quando pedido. Use uma vez (SyncProvider).
export function useSync(): SyncHandle {
  const client = useQueryClient();
  const configured = !!useCredentials().data;
  const { status, error } = useSyncExternalStore(subscribeSync, getSyncSnapshot);
  const stateQ = useQuery({
    queryKey: queryKeys.syncState,
    queryFn: async () => getSyncState(await getDatabase()),
  });

  const syncNow = useCallback(
    (opts?: SyncOptions) => runSync(opts).finally(() => client.invalidateQueries({ queryKey: DB_KEY })),
    [client],
  );

  useEffect(() => {
    if (!configured) return;
    const quiet = () => syncNow().catch(() => undefined);
    const ifOlder = (ms: number) =>
      void lastSyncedMs().then((at) => (Date.now() - at > ms ? quiet() : undefined));
    ifOlder(JUST_SYNCED_MS);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') ifOlder(STALE_MS);
    });
    return () => sub.remove();
  }, [configured, syncNow]);

  return { status, error, lastSyncedAt: stateQ.data?.lastSyncedAt ?? null, hasData: !!stateQ.data, syncNow };
}
