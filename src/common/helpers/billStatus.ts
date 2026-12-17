// Nome do status da fatura em português. Arquivo puro.
import type { BillStatus } from '@/common/types/api';

export const BILL_STATUS_LABEL: Record<BillStatus, string> = {
  open: 'Aberta',
  closed: 'Fechada',
  past: 'Vencida',
};
