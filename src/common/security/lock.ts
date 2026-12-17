// Regras do bloqueio do app (Face ID ou código do celular). Arquivo puro.

// Fora do app por até este tempo, ele volta sem pedir o Face ID de novo.
export const LOCK_GRACE_MS = 60_000;

// O bloqueio vem ligado; só "0" salvo no SQLite desliga.
export function lockEnabled(saved: string | null | undefined): boolean {
  return saved !== '0';
}

// Ao voltar para o app: bloqueia se ficou fora mais que a folga.
export function shouldLockOnReturn(leftAt: number | null, now: number, graceMs = LOCK_GRACE_MS): boolean {
  return leftAt != null && now - leftAt > graceMs;
}
