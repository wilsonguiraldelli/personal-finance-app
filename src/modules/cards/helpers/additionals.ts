// Compras separadas por portador: seus cartões e cada cartão adicional. Arquivo puro.
import type { CardTransaction, CategoryTotal } from '@/common/types/api';

import { round2 } from '../../../common/helpers/math.ts';

export type HolderGroup<T extends CardTransaction = CardTransaction> = {
  key: string; // 'mine', o final do adicional ou 'other' (adicional sem final)
  title: string;
  total: number; // compras menos estornos
  items: T[]; // mais recentes primeiro
};

function net(t: CardTransaction): number {
  return t.inflow ? -Math.abs(t.amount) : Math.abs(t.amount);
}

// Seus cartões primeiro; depois cada adicional, do maior gasto para o menor.
export function splitByHolder<T extends CardTransaction>(txs: readonly T[]): HolderGroup<T>[] {
  const groups = new Map<string, HolderGroup<T>>();
  for (const t of txs) {
    const key = t.isMine ? 'mine' : t.cardLast4 || 'other';
    let g = groups.get(key);
    if (!g) {
      const title = key === 'mine' ? 'Seus cartões' : key === 'other' ? 'Adicional' : `Adicional •• ${key}`;
      g = { key, title, total: 0, items: [] };
      groups.set(key, g);
    }
    g.items.push(t);
    g.total = round2(g.total + net(t));
  }
  for (const g of groups.values()) {
    g.items.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }
  const mine = groups.get('mine');
  const others = [...groups.values()].filter((g) => g.key !== 'mine').sort((a, b) => b.total - a.total);
  return mine ? [mine, ...others] : others;
}

// Totais de cada adicional, para o resumo da fatura.
export function additionalTotals(
  txs: readonly CardTransaction[],
): { key: string; label: string; total: number }[] {
  return splitByHolder(txs)
    .filter((g) => g.key !== 'mine')
    .map((g) => ({ key: g.key, label: g.key === 'other' ? 'Sem final' : `•• ${g.key}`, total: g.total }));
}

// Gastos por categoria raiz de um portador (para a rosca da página de adicionais). Estornos ficam de fora.
export function categoryTotals(txs: readonly CardTransaction[]): CategoryTotal[] {
  const sums = new Map<string, CategoryTotal>();
  let all = 0;
  for (const t of txs) {
    if (t.inflow) continue;
    const name = t.categoryGroupName || t.category || 'Sem categoria';
    const id = t.categoryGroup || name;
    const v = Math.abs(t.amount);
    const cur = sums.get(id) ?? { id, name, amount: 0, share: 0 };
    cur.amount = round2(cur.amount + v);
    sums.set(id, cur);
    all = round2(all + v);
  }
  return [...sums.values()]
    .map((c) => ({ ...c, share: all > 0 ? c.amount / all : 0 }))
    .sort((a, b) => b.amount - a.amount);
}
