// Faturas por mês de referência (AAAA-MM). Arquivo puro.
import type { Bill, Card } from '@/common/types/api';

import { round2 } from '../../../common/helpers/math.ts';
import { isoMonth } from '../../../common/utils/dates.ts';

export type MonthBill = {
  card: Card;
  bill: Bill | null;
  // Meus gastos na fatura (só meus cartões).
  mine: number;
  // Total da fatura na Pluggy.
  total: number;
};

export type MonthTotals = {
  mine: number;
  total: number;
  firstDue: string | null;
  lastDue: string | null;
  // Cartões com fatura no mês.
  count: number;
};

const HISTORY = 12;

// Meses com alguma fatura, do mais antigo para o mais novo (no máximo os últimos 12).
export function availableMonths(cards: readonly Card[]): string[] {
  const set = new Set<string>();
  for (const c of cards) for (const b of c.bills) if (b.refMonth) set.add(b.refMonth);
  return [...set].sort().slice(-HISTORY);
}

// O mês atual quando existe; senão o último que já passou; senão o primeiro.
export function defaultMonth(months: readonly string[], today: Date): string {
  const current = isoMonth(today);
  if (months.includes(current)) return current;
  const past = months.filter((m) => m < current);
  return past.at(-1) ?? months[0] ?? current;
}

// Uma linha por cartão; cartão sem fatura no mês fica com 0.
export function monthBills(cards: readonly Card[], month: string): MonthBill[] {
  return cards.map((card) => {
    const bill = card.bills.find((b) => b.refMonth === month) ?? null;
    return { card, bill, mine: bill?.mine ?? 0, total: bill?.amount ?? 0 };
  });
}

export function monthTotals(rows: readonly MonthBill[]): MonthTotals {
  const dues = rows
    .map((r) => r.bill?.dueDate ?? null)
    .filter((d): d is string => !!d)
    .sort();
  return {
    mine: round2(rows.reduce((s, r) => s + r.mine, 0)),
    total: round2(rows.reduce((s, r) => s + r.total, 0)),
    firstDue: dues[0] ?? null,
    lastDue: dues.at(-1) ?? null,
    count: rows.filter((r) => r.bill).length,
  };
}
