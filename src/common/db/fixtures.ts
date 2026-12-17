// Linhas de exemplo para os testes de SQL. Só para testes.
import type { AccountRow } from './accounts.ts';
import type { BillRow } from './bills.ts';
import type { TxRow } from './transactions.ts';

export function account(p: Partial<AccountRow> & { id: string }): AccountRow {
  return {
    connectionId: 'item',
    kind: 'bank',
    subtype: null,
    name: p.id,
    number: null,
    balance: 0,
    currency: 'BRL',
    institutionName: 'Banco',
    institutionImageUrl: null,
    institutionColor: null,
    brand: null,
    creditLimit: null,
    availableLimit: null,
    filterApplies: false,
    ...p,
  };
}

export function bill(p: Partial<BillRow> & { id: string }): BillRow {
  return {
    cardId: 'cc',
    refMonth: '2026-11',
    status: 'CLOSED',
    dueDate: '2026-12-10',
    closingDate: '2026-12-03',
    amount: 100,
    mine: 100,
    minimumPayment: null,
    ...p,
  };
}

export function tx(p: Partial<TxRow> & { id: string }): TxRow {
  return {
    accountId: 'acc',
    kind: 'bank',
    date: '2026-12-01',
    pending: false,
    description: p.id,
    descriptionRaw: null,
    amount: -10,
    inflow: false,
    categoryName: 'Supermercado',
    categoryGroup: '08000000',
    categoryGroupName: 'Alimentação',
    billId: null,
    cardLast4: null,
    isMine: true,
    installmentNumber: null,
    installmentTotal: null,
    purchaseDate: null,
    purchaseTotal: null,
    merchantName: null,
    merchantCnpj: null,
    balanceAfter: null,
    operationType: null,
    paymentMethod: null,
    paymentReference: null,
    paymentReason: null,
    cpName: null,
    cpDocumentType: null,
    cpDocument: null,
    cpBank: null,
    cpBranch: null,
    cpAccount: null,
    notSpending: null,
    spendAmount: 0,
    ...p,
  };
}
