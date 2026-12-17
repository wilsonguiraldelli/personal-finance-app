// Cartão principal e minicartões do Resumo. Arquivo puro.
import type { Look } from '@/common/helpers/display';
import type { BankStyle } from '@/common/theme/banks';
import type { Card } from '@/common/types/api';

import { BILL_STATUS_LABEL } from '../../../common/helpers/billStatus.ts';
import { cardLook } from '../../../common/helpers/display.ts';
import { ALL_CARDS_STYLE, last4 } from '../../../common/theme/banks.ts';
import { daysLeftInMonth, isoMonth, monthName, plural, shortDate } from '../../../common/utils/dates.ts';
import { type MonthBill, monthTotals } from '../../cards/helpers/bills.ts';

export type Selection = 'all' | string;

export type HeroModel = {
  // null = "Todas as faturas".
  cardId: string | null;
  billId: string | null;
  style: BankStyle;
  glow: boolean;
  imageUrl: string | null;
  name: string;
  kicker: string;
  // Meus gastos.
  amount: number;
  left: string;
  right: string;
  pill: string | null;
  dots: string[];
};

const ALL_STYLE: BankStyle = { ...ALL_CARDS_STYLE, wordmark: 'Todas as faturas' };

function allRight(rows: readonly MonthBill[]): string {
  const t = monthTotals(rows);
  if (t.count === 0) return 'sem faturas';
  if (!t.firstDue || !t.lastDue)
    return rows.every((r) => !r.bill || r.bill.status === 'open') ? 'faturas abertas' : '';
  if (t.firstDue === t.lastDue) return `${t.count === 1 ? 'vence' : 'vencem'} ${shortDate(t.firstDue)}`;
  return `vencem ${t.firstDue.slice(8, 10)} a ${shortDate(t.lastDue)}`;
}

// look: nome e cor de cada cartão (com a personalização salva no celular).
export function heroFor(
  selection: Selection,
  rows: readonly MonthBill[],
  month: string,
  look: (c: Card) => Look = cardLook,
): HeroModel {
  const row = selection === 'all' ? undefined : rows.find((r) => r.card.id === selection);
  if (!row) {
    return {
      cardId: null,
      billId: null,
      style: ALL_STYLE,
      glow: true,
      imageUrl: null,
      name: 'Todas as faturas',
      kicker: `Total das faturas de ${monthName(month)}`,
      amount: monthTotals(rows).mine,
      left: plural(rows.length, 'cartão', 'cartões'),
      right: allRight(rows),
      pill: null,
      dots: rows.slice(0, 5).map((r) => look(r.card).color),
    };
  }
  const { card, bill } = row;
  const l = look(card);
  return {
    cardId: card.id,
    billId: bill?.id ?? null,
    style: l.style,
    glow: false,
    imageUrl: l.custom ? null : card.institution.imageUrl,
    name: l.title,
    kicker: `Fatura de ${monthName(month)}`,
    amount: row.mine,
    left: `•••• ${last4(card.number)}`,
    right: bill ? (bill.dueDate ? `vence ${shortDate(bill.dueDate)}` : '') : 'sem fatura',
    pill: bill ? BILL_STATUS_LABEL[bill.status] : null,
    dots: [],
  };
}

// Ordem dos minicartões: o selecionado sai da fileira e "Todas" entra no começo.
export function miniOrder(selection: Selection, rows: readonly MonthBill[]): Selection[] {
  const ids = rows.map((r) => r.card.id);
  if (selection === 'all' || !ids.includes(selection)) return ids;
  return ['all', ...ids.filter((id) => id !== selection)];
}

export function greeting(now: Date): string {
  const h = now.getHours();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

export function purchasesTitle(
  selection: Selection,
  rows: readonly MonthBill[],
  look: (c: Card) => Look = cardLook,
): string {
  const row = rows.find((r) => r.card.id === selection);
  return row ? `Compras no ${look(row.card).title}` : 'Gastos do mês';
}

// Dias que faltam para usar o limite no mês escolhido: o mês atual conta a partir de hoje,
// meses passados já acabaram e meses futuros têm todos os dias.
export function limitDaysLeft(month: string, today: Date): number {
  const current = isoMonth(today);
  if (month === current) return daysLeftInMonth(today);
  if (month < current) return 0;
  const [y = 0, m = 1] = month.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}
