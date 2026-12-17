// Busca o GET /sync e grava no SQLite. Arquivo puro: fetch, banco e relógio vêm de fora.
import type { PluggyCredentials } from '../helpers/credentials.ts';
import { writeSync } from '../db/sync.ts';
import { getSyncState } from '../db/syncState.ts';
import type { Db } from '../db/types.ts';
import { decodeSync } from './decodeSync.ts';
import { planSync } from './plan.ts';

export type SyncOptions = { force?: 'full'; creds?: PluggyCredentials };

export type SyncDeps = {
  fetchSync: (from: string, creds?: PluggyCredentials) => Promise<unknown>;
  getDb: () => Promise<Db>;
  now: () => Date;
};

export type SyncService = { syncOnce: (opts?: SyncOptions) => Promise<void> };

export function createSyncService(deps: SyncDeps): SyncService {
  let running: Promise<void> | null = null;

  async function run(opts: SyncOptions): Promise<void> {
    const db = await deps.getDb();
    const state = await getSyncState(db);
    let plan = planSync(state, deps.now(), opts.force ?? null);
    let res = decodeSync(await deps.fetchSync(plan.from, opts.creds));
    // Regras novas no backend: os dados guardados ficaram velhos, refaz tudo.
    if (!plan.full && state && res.rulesVersion !== state.rulesVersion) {
      plan = planSync(state, deps.now(), 'full');
      res = decodeSync(await deps.fetchSync(plan.from, opts.creds));
    }
    await writeSync(db, res, plan.full);
  }

  return {
    // Uma sync comum pedida durante outra espera a mesma. Forçada ou com outras credenciais
    // roda depois da que está em andamento.
    syncOnce(opts = {}) {
      if (running && !opts.force && !opts.creds) return running;
      const prev = running ?? Promise.resolve();
      const next = prev
        .catch(() => undefined)
        .then(() => run(opts))
        .finally(() => {
          if (running === next) running = null;
        });
      running = next;
      return next;
    },
  };
}
