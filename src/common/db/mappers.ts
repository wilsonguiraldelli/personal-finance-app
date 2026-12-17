// Linhas do SQLite → tipos das telas. Arquivo puro.
import type {
  AccountStatement,
  AccountTransaction,
  BankAccount,
  Bill,
  Card,
  CardStatement,
  CardTransaction,
  Connection,
  NotSpending,
} from '@/common/types/api';

import { round2 } from '../helpers/math.ts';
import type { AccountRow } from './accounts.ts';
import type { BillRow } from './bills.ts';
import type { ConnectionRow } from './connections.ts';
import type { CategoryTotalRow, TxRow } from './transactions.ts';

export function toBill(b: BillRow): Bill {
  return {
    id: b.id,
    refMonth: b.refMonth,
    status: b.status === 'OPEN' ? 'open' : b.status === 'PAST' ? 'past' : 'closed',
    dueDate: b.dueDate,
    closingDate: b.closingDate,
    amount: b.amount,
    mine: b.mine ?? b.amount,
    minimumPayment: b.minimumPayment,
  };
}

function institution(a: AccountRow): Card['institution'] {
  return { name: a.institutionName, imageUrl: a.institutionImageUrl, color: a.institutionColor };
}

export function toCard(a: AccountRow, bills: readonly BillRow[]): Card {
  return {
    id: a.id,
    name: a.name,
    number: a.number ?? '',
    brand: a.brand ?? '',
    institution: institution(a),
    creditLimit: a.creditLimit,
    availableLimit: a.availableLimit,
    filterApplies: a.filterApplies,
    bills: bills.map(toBill),
  };
}

export function toBankAccount(a: AccountRow): BankAccount {
  return {
    id: a.id,
    name: a.name,
    number: a.number ?? '',
    subtype: a.subtype ?? '',
    balance: a.balance,
    institution: institution(a),
  };
}

export function toConnection(c: ConnectionRow): Connection {
  return { id: c.id, name: c.name, imageUrl: c.imageUrl, status: c.status ?? '', updatedAt: c.updatedAt };
}

export function toCardTransaction(t: TxRow): CardTransaction {
  const n = t.installmentNumber ?? 0;
  const total = t.installmentTotal ?? 0;
  return {
    id: t.id,
    date: t.date,
    description: t.description,
    amount: t.amount,
    category: t.categoryName,
    categoryGroup: t.categoryGroup,
    categoryGroupName: t.categoryGroupName,
    inflow: t.inflow,
    installment: n > 0 && total > 1 ? { number: n, total } : null,
    cardLast4: t.cardLast4 ?? '',
    isMine: t.isMine,
    pending: t.pending,
    purchaseDate: t.purchaseDate,
    purchaseTotal: t.purchaseTotal,
    merchantName: t.merchantName,
    merchantCnpj: t.merchantCnpj,
  };
}

const NOT_SPENDING: readonly NotSpending[] = ['own_transfer', 'investment', 'bill_payment', 'additional'];

function notSpending(v: string | null): NotSpending | null {
  return NOT_SPENDING.find((k) => k === v) ?? null;
}

function payment(t: TxRow): AccountTransaction['payment'] {
  const counterparty =
    t.cpName || t.cpDocument
      ? {
          name: t.cpName ?? '',
          documentType: t.cpDocumentType,
          document: t.cpDocument,
          bank: t.cpBank,
          branch: t.cpBranch,
          account: t.cpAccount,
        }
      : null;
  if (!t.paymentMethod && !t.paymentReference && !t.paymentReason && !counterparty) return null;
  return { method: t.paymentMethod, reference: t.paymentReference, reason: t.paymentReason, counterparty };
}

export function toAccountTransaction(t: TxRow): AccountTransaction {
  return {
    id: t.id,
    date: t.date,
    description: t.description,
    amount: t.amount,
    category: t.categoryName,
    inflow: t.inflow,
    pending: t.pending,
    descriptionRaw: t.descriptionRaw,
    balance: t.balanceAfter,
    operationType: t.operationType,
    payment: payment(t),
    notSpending: notSpending(t.notSpending),
  };
}

export function toCardStatement(
  card: Card,
  bill: Bill,
  txs: readonly TxRow[],
  cats: readonly CategoryTotalRow[],
): CardStatement {
  const sum = cats.reduce((s, c) => s + c.amount, 0);
  return {
    card,
    bill,
    mine: bill.mine,
    total: bill.amount,
    purchasesCount: txs.filter((t) => t.spendAmount > 0).length,
    categories: cats.map((c) => ({
      id: c.group,
      name: c.name || 'Sem categoria',
      amount: c.amount,
      share: sum > 0 ? c.amount / sum : 0,
    })),
    transactions: txs.map(toCardTransaction),
  };
}

export function toAccountStatement(
  account: BankAccount,
  month: string,
  txs: readonly TxRow[],
): AccountStatement {
  let income = 0;
  let expenses = 0;
  for (const t of txs) {
    if (t.inflow) income += Math.abs(t.amount);
    else expenses += Math.abs(t.amount);
  }
  return {
    account,
    month,
    income: round2(income),
    expenses: round2(expenses),
    transactions: txs.map(toAccountTransaction),
  };
}
