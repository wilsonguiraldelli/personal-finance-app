// Converte a resposta do GET /sync (snake_case) nas linhas do SQLite. Arquivo puro.
import { arr, bool, num, numOrNull, obj, type Obj, str, strOrNull } from '../api/decode.ts';
import type { AccountRow } from '../db/accounts.ts';
import type { BillRow } from '../db/bills.ts';
import type { ConnectionRow } from '../db/connections.ts';
import type { TxRow } from '../db/transactions.ts';

export type SyncResponse = {
  syncedAt: string;
  from: string;
  rulesVersion: number;
  connections: ConnectionRow[];
  accounts: AccountRow[];
  bills: BillRow[];
  transactions: TxRow[];
};

function connection(v: unknown): ConnectionRow {
  const o = obj(v, 'conexão');
  return {
    id: str(o.id),
    name: str(o.name),
    imageUrl: strOrNull(o.image_url),
    status: strOrNull(o.status),
    updatedAt: strOrNull(o.updated_at),
  };
}

function account(v: unknown): AccountRow {
  const o = obj(v, 'conta');
  return {
    id: str(o.id),
    connectionId: str(o.connection_id),
    kind: str(o.kind) === 'card' ? 'card' : 'bank',
    subtype: strOrNull(o.subtype),
    name: str(o.name),
    number: strOrNull(o.number),
    balance: num(o.balance),
    currency: strOrNull(o.currency),
    institutionName: str(o.institution_name),
    institutionImageUrl: strOrNull(o.institution_image_url),
    institutionColor: strOrNull(o.institution_color),
    brand: strOrNull(o.brand),
    creditLimit: numOrNull(o.credit_limit),
    availableLimit: numOrNull(o.available_limit),
    filterApplies: bool(o.filter_applies),
  };
}

function bill(v: unknown): BillRow {
  const o = obj(v, 'fatura');
  const s = str(o.status).toUpperCase();
  return {
    id: str(o.id),
    cardId: str(o.card_id),
    refMonth: str(o.ref_month),
    status: s === 'OPEN' ? 'OPEN' : s === 'PAST' ? 'PAST' : 'CLOSED',
    dueDate: strOrNull(o.due_date),
    closingDate: strOrNull(o.closing_date),
    amount: num(o.amount),
    mine: numOrNull(o.mine),
    minimumPayment: numOrNull(o.minimum_payment),
  };
}

function installment(v: unknown): [number | null, number | null] {
  const m = typeof v === 'string' ? /^(\d+)\s*\/\s*(\d+)$/.exec(v.trim()) : null;
  return m ? [Number(m[1]), Number(m[2])] : [null, null];
}

function party(p: Obj | null): Obj {
  return p && p.counterparty !== null && typeof p.counterparty === 'object' ? (p.counterparty as Obj) : {};
}

function transaction(v: unknown): TxRow {
  const o = obj(v, 'lançamento');
  const pay = o.payment !== null && typeof o.payment === 'object' ? (o.payment as Obj) : null;
  const cp = party(pay);
  const [n, total] = installment(o.installment);
  return {
    id: str(o.id),
    accountId: str(o.account_id),
    kind: str(o.kind) === 'card' ? 'card' : 'bank',
    date: str(o.date),
    pending: str(o.status) === 'PENDING',
    description: str(o.description),
    descriptionRaw: strOrNull(o.description_raw),
    amount: num(o.amount),
    inflow: bool(o.inflow),
    categoryName: str(o.category) || 'Sem categoria',
    categoryGroup: str(o.category_group),
    categoryGroupName: str(o.category_group_name) || 'Sem categoria',
    billId: strOrNull(o.bill_id),
    cardLast4: strOrNull(o.card_last4),
    isMine: o.is_mine == null ? true : bool(o.is_mine),
    installmentNumber: n,
    installmentTotal: total,
    purchaseDate: strOrNull(o.purchase_date),
    purchaseTotal: numOrNull(o.purchase_total),
    merchantName: strOrNull(o.merchant_name),
    merchantCnpj: strOrNull(o.merchant_cnpj),
    balanceAfter: numOrNull(o.balance),
    operationType: strOrNull(o.operation_type),
    paymentMethod: pay ? strOrNull(pay.method) : null,
    paymentReference: pay ? strOrNull(pay.reference) : null,
    paymentReason: pay ? strOrNull(pay.reason) : null,
    cpName: strOrNull(cp.name),
    cpDocumentType: strOrNull(cp.document_type),
    cpDocument: strOrNull(cp.document),
    cpBank: strOrNull(cp.bank),
    cpBranch: strOrNull(cp.branch),
    cpAccount: strOrNull(cp.account),
    notSpending: strOrNull(o.not_spending),
    spendAmount: num(o.spend_amount),
  };
}

export function decodeSync(v: unknown): SyncResponse {
  const o = obj(v, 'sincronização');
  return {
    syncedAt: str(o.synced_at),
    from: str(o.from),
    rulesVersion: num(o.rules_version),
    connections: arr(o.connections, connection),
    accounts: arr(o.accounts, account),
    bills: arr(o.bills, bill),
    transactions: arr(o.transactions, transaction),
  };
}
