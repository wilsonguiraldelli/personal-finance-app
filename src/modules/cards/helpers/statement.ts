// Compras de uma fatura. Arquivo puro.
import type { Card, CardTransaction, Installment } from '@/common/types/api';

export { groupByDay } from '../../../common/helpers/days.ts';

export type PurchaseMode = 'recent' | 'top';

// Compra com o cartão de onde veio (lista "Compras do mês" do Resumo).
export type PurchaseWithCard = CardTransaction & { card: Card; billId: string };

export function installmentLabel(i: Installment | null): string | undefined {
  return i ? `Parcela ${i.number}/${i.total}` : undefined;
}

// Compra de cartão adicional: "Adicional •• 1234".
export function additionalBadge(t: CardTransaction): string | undefined {
  if (t.isMine) return undefined;
  return t.cardLast4 ? `Adicional •• ${t.cardLast4}` : 'Adicional';
}
