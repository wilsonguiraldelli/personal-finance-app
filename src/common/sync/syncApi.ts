import { apiGet } from '@/common/api/client';
import { getDatabase } from '@/common/db/db';
import type { Db } from '@/common/db/types';
import type { PluggyCredentials } from '@/common/helpers/credentials';

import { createSyncService } from './syncService';

// O servidor gratuito dorme sem uso e leva até ~1 min para acordar.
const SYNC_TIMEOUT_MS = 90_000;

// GET /sync?from=AAAA-MM-DD. Devolve o JSON cru; decodeSync converte.
export async function fetchSync(from: string, creds?: PluggyCredentials): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), SYNC_TIMEOUT_MS);
  try {
    return await apiGet(`/sync?from=${encodeURIComponent(from)}`, (raw) => raw, ctrl.signal, creds);
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') {
      throw new Error('O servidor demorou demais para responder. Tente de novo.');
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

const getDb = (): Promise<Db> => getDatabase();

// Serviço único do app.
export const syncService = createSyncService({ fetchSync, getDb, now: () => new Date() });
