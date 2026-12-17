// Cálculos genéricos. Arquivo puro (sem React Native): roda também no `node --test`.

export function round2(v: number): number {
  return Math.round((v + Number.EPSILON) * 100) / 100;
}

export function sum(xs: readonly number[]): number {
  return round2(xs.reduce((acc, x) => acc + x, 0));
}

// Parte de um total, entre 0 e 1. Total zero dá 0.
export function share(part: number, total: number): number {
  if (!total) return 0;
  return part / total;
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export type UsageTone = 'green' | 'orange' | 'red';

// Cor da barra de uso (limite do cartão, limite de gastos): verde até 75%,
// laranja até 95% e vermelho perto do limite ou acima dele.
export function usageTone(pct: number): UsageTone {
  if (pct <= 0.75) return 'green';
  if (pct <= 0.95) return 'orange';
  return 'red';
}
