// Quando os bancos sincronizaram pela última vez no MeuPluggy (uma vez a cada 24 h). Arquivo puro.
import type { Connection } from '@/common/types/api';

import { timeAgo } from '../utils/dates.ts';

// A mais antiga: é ela que diz quão atrasados podem estar os dados.
export function oldestSync(connections: readonly Connection[]): string | null {
  const dates = connections.map((c) => c.updatedAt).filter((d): d is string => !!d);
  return dates.sort()[0] ?? null;
}

export function syncLabel(iso: string | null, now: Date): string {
  return iso ? `Bancos sincronizados ${timeAgo(iso, now)}` : 'Sincronização dos bancos desconhecida';
}

export type SyncStatusKind = 'idle' | 'syncing' | 'error';

// Linha de status do Resumo sobre a sincronização do app com o servidor.
export function syncStatusLabel(status: SyncStatusKind, lastSyncedAt: string | null, now: Date): string {
  if (status === 'syncing') return 'Atualizando…';
  if (status === 'error') return 'Não foi possível atualizar';
  return lastSyncedAt ? `Atualizado ${timeAgo(lastSyncedAt, now)}` : 'Ainda não atualizado';
}
