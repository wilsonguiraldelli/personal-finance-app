// Linhas da página da operação de conta. Arquivo puro.
import type { AccountTransaction } from '@/common/types/api';

import { fullDate } from '../../../common/utils/dates.ts';
import { bankName, formatDocument } from '../../../common/utils/documents.ts';
import { formatBRL } from '../../../common/utils/money.ts';
import { notSpendingLabel } from './spending.ts';

export type DetailRow = { label: string; value: string };

const KINDS: Record<string, string> = {
  PIX: 'Pix',
  TED: 'TED',
  DOC: 'DOC',
  BOLETO: 'Boleto',
  TRANSFERENCIA_MESMA_INSTITUICAO: 'Transferência entre contas',
  TARIFA_SERVICOS_AVULSOS: 'Tarifa',
  CARTAO: 'Cartão',
  SAQUE: 'Saque',
  DEPOSITO: 'Depósito',
};

// Pix, TED, Boleto... pela forma de pagamento ou pelo tipo da operação.
export function operationKind(t: AccountTransaction): string | null {
  const raw = t.payment?.method ?? t.operationType;
  if (!raw) return null;
  const key = raw.toUpperCase();
  if (KINDS[key]) return KINDS[key];
  if (key.startsWith('TARIFA')) return 'Tarifa';
  return raw.charAt(0) + raw.slice(1).toLowerCase().replace(/_/g, ' ');
}

// Detalhes da operação, na ordem da tela. Só entram as linhas que o banco preencheu.
export function operationDetails(t: AccountTransaction, account: string, hidden: boolean): DetailRow[] {
  const rows: DetailRow[] = [{ label: 'Data', value: fullDate(t.date) }];
  const kind = operationKind(t);
  if (kind) rows.push({ label: 'Tipo', value: kind });
  const other = t.payment?.counterparty;
  if (other) {
    if (other.name) rows.push({ label: t.inflow ? 'De' : 'Para', value: other.name });
    if (other.document)
      rows.push({ label: 'Documento', value: formatDocument(other.documentType, other.document) });
    if (other.bank) rows.push({ label: 'Banco', value: bankName(other.bank) });
    const where = [other.branch, other.account].filter(Boolean).join(' · ');
    if (where) rows.push({ label: 'Agência e conta', value: where });
  }
  if (t.payment?.reason) rows.push({ label: 'Motivo', value: t.payment.reason });
  if (t.category && t.category !== 'Sem categoria') rows.push({ label: 'Categoria', value: t.category });
  const notSpending = notSpendingLabel(t.notSpending);
  if (notSpending) rows.push({ label: 'Gastos do mês', value: `Não entra · ${notSpending}` });
  rows.push({ label: 'Conta', value: account });
  rows.push({ label: 'Situação', value: t.pending ? 'Pendente' : 'Lançada' });
  if (t.balance != null) rows.push({ label: 'Saldo depois', value: formatBRL(t.balance, hidden) });
  if (t.payment?.reference) rows.push({ label: 'Identificador', value: t.payment.reference });
  if (t.descriptionRaw && t.descriptionRaw !== t.description) {
    rows.push({ label: 'Descrição no banco', value: t.descriptionRaw });
  }
  return rows;
}
