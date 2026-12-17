// Linhas da página da compra. Arquivo puro.
import type { Card, CardTransaction } from '@/common/types/api';

import { fullDate } from '../../../common/utils/dates.ts';
import { formatCnpj } from '../../../common/utils/documents.ts';
import { formatBRL } from '../../../common/utils/money.ts';

export type DetailRow = { label: string; value: string };

export { formatCnpj } from '../../../common/utils/documents.ts';

// Detalhes da compra, na ordem da tela. Só entram as linhas que a Pluggy preencheu.
export function purchaseDetails(t: CardTransaction, card: Card, hidden: boolean): DetailRow[] {
  const rows: DetailRow[] = [];
  const bought = t.purchaseDate ?? t.date;
  rows.push({ label: 'Data da compra', value: fullDate(bought) });
  if (t.purchaseDate && t.purchaseDate.slice(0, 10) !== t.date.slice(0, 10)) {
    rows.push({ label: 'Lançada em', value: fullDate(t.date) });
  }
  if (t.installment) {
    rows.push({ label: 'Parcela', value: `${t.installment.number} de ${t.installment.total}` });
    if (t.purchaseTotal != null) {
      rows.push({ label: 'Valor total da compra', value: formatBRL(t.purchaseTotal, hidden) });
    }
  }
  rows.push({ label: 'Categoria', value: t.inflow ? 'Pagamento ou estorno' : t.category });
  rows.push({
    label: 'Cartão',
    value: card.institution.name ? `${card.institution.name} · ${card.name}` : card.name,
  });
  if (t.cardLast4) {
    rows.push({ label: 'Final do cartão', value: `•• ${t.cardLast4}${t.isMine ? '' : ' (adicional)'}` });
  }
  rows.push({ label: 'Situação', value: t.pending ? 'Pendente' : 'Lançada' });
  if (t.merchantName) rows.push({ label: 'Estabelecimento', value: t.merchantName });
  if (t.merchantCnpj) rows.push({ label: 'CNPJ', value: formatCnpj(t.merchantCnpj) });
  return rows;
}
