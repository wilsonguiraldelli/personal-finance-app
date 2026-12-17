// Textos das faturas. Arquivo puro.
import type { Bill } from '@/common/types/api';

import { monthName, plural, shortDate } from '../../../common/utils/dates.ts';
import type { MonthTotals } from './bills.ts';

// "3 cartões · vencem entre 05 e 12/01", "1 cartão · vence 08/01".
export function dueNote(t: MonthTotals): string {
  if (t.count === 0) return 'Nenhuma fatura neste mês';
  const head = plural(t.count, 'cartão', 'cartões');
  if (!t.firstDue || !t.lastDue) return head;
  if (t.firstDue === t.lastDue)
    return `${head} · ${t.count === 1 ? 'vence' : 'vencem'} ${shortDate(t.firstDue)}`;
  return `${head} · vencem entre ${t.firstDue.slice(8, 10)} e ${shortDate(t.lastDue)}`;
}

// "Fatura de dezembro" (com o ano quando não é o ano de hoje).
export function billLabel(bill: Pick<Bill, 'refMonth'>, today: Date): string {
  const year = bill.refMonth.slice(0, 4);
  return `Fatura de ${monthName(bill.refMonth)}${year === String(today.getFullYear()) ? '' : ` ${year}`}`;
}
