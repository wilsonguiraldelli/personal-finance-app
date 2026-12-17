// Que janela pedir ao GET /sync. Arquivo puro.
import type { SyncState } from '../db/syncState.ts';

export const FULL_MONTHS = 6;

export type SyncPlan = { from: string; full: boolean };

// Dia 1 do mês `back` meses antes de `today` (data local), em AAAA-MM-DD.
function monthStart(today: Date, back: number): string {
  const d = new Date(today.getFullYear(), today.getMonth() - back, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}

// Sem dados (ou forçada): 6 meses, completa. Depois: do dia 1 do mês anterior
// (a fatura aberta começa no mês passado).
export function planSync(state: SyncState | null, today: Date, force: 'full' | null): SyncPlan {
  if (!state || force === 'full') return { from: monthStart(today, FULL_MONTHS), full: true };
  return { from: monthStart(today, 1), full: false };
}
