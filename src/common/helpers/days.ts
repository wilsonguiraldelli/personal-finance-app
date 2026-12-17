// Agrupa lançamentos por dia, do mais novo para o mais antigo. Arquivo puro.
import { round2 } from './math.ts';

type Dated = { date: string; amount: number; inflow: boolean };

export type DayGroup<T> = { day: string; total: number; items: T[] };

// total = saídas menos entradas do dia (estornos e pagamentos abatem).
export function groupByDay<T extends Dated>(txs: readonly T[]): DayGroup<T>[] {
  const byDay = new Map<string, DayGroup<T>>();
  for (const t of txs) {
    const day = t.date.slice(0, 10);
    let g = byDay.get(day);
    if (!g) {
      g = { day, total: 0, items: [] };
      byDay.set(day, g);
    }
    g.items.push(t);
    g.total = round2(g.total + (t.inflow ? -Math.abs(t.amount) : Math.abs(t.amount)));
  }
  return [...byDay.values()].sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
}
