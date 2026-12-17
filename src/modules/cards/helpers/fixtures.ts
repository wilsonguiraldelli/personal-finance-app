// Dados de exemplo para os testes do módulo cards. Arquivo puro.
import type { Bill, Card, CardTransaction } from '@/common/types/api';

export function bill(p: Partial<Bill> & Pick<Bill, 'id' | 'refMonth'>): Bill {
  return {
    status: 'open',
    dueDate: null,
    closingDate: null,
    amount: 0,
    mine: p.amount ?? 0,
    minimumPayment: null,
    ...p,
  };
}

export function card(p: Partial<Card> & Pick<Card, 'id'>): Card {
  return {
    name: p.id,
    number: '1234',
    brand: '',
    institution: { name: 'Nubank', imageUrl: null, color: null },
    creditLimit: null,
    availableLimit: null,
    filterApplies: false,
    bills: [],
    ...p,
  };
}

export function tx(p: Partial<CardTransaction> & Pick<CardTransaction, 'id'>): CardTransaction {
  return {
    date: '2026-12-10',
    description: p.id,
    amount: 10,
    category: 'Compras',
    categoryGroup: '',
    categoryGroupName: '',
    inflow: false,
    installment: null,
    cardLast4: '',
    isMine: true,
    pending: false,
    purchaseDate: null,
    purchaseTotal: null,
    merchantName: null,
    merchantCnpj: null,
    ...p,
  };
}
