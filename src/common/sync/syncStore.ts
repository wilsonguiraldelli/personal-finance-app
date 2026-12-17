// Estado da sincronização em andamento, fora do React (lido com useSyncExternalStore).
import { errorMessage } from '@/common/api/client';

import { syncService } from './syncApi';
import type { SyncOptions } from './syncService';

export type SyncStatus = 'idle' | 'syncing' | 'error';
export type SyncSnapshot = { status: SyncStatus; error: string | null };

let snapshot: SyncSnapshot = { status: 'idle', error: null };
const listeners = new Set<() => void>();

function set(next: SyncSnapshot): void {
  snapshot = next;
  for (const l of listeners) l();
}

export function subscribeSync(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSyncSnapshot(): SyncSnapshot {
  return snapshot;
}

// Roda uma sync e publica o status. O erro também é repassado a quem chamou.
export async function runSync(opts?: SyncOptions): Promise<void> {
  set({ status: 'syncing', error: null });
  try {
    await syncService.syncOnce(opts);
    set({ status: 'idle', error: null });
  } catch (e) {
    set({ status: 'error', error: errorMessage(e) });
    throw e;
  }
}
