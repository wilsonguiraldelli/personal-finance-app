// Lançamentos de contas e cartões, já resolvidos pelo backend. Todo total de gastos é
// SUM(spend_amount): compra sua +, estorno seu −, saída de conta que conta +, o resto 0. Arquivo puro.
import { placeholders, type Db, type SqlValue } from './types.ts';

export type TxKind = 'bank' | 'card';

export type TxRow = {
  id: string;
  accountId: string;
  kind: TxKind;
  date: string; // AAAA-MM-DD
  pending: boolean;
  description: string;
  descriptionRaw: string | null;
  amount: number; // sinal da Pluggy
  inflow: boolean;
  categoryName: string;
  categoryGroup: string;
  categoryGroupName: string;
  billId: string | null;
  cardLast4: string | null;
  isMine: boolean;
  installmentNumber: number | null;
  installmentTotal: number | null;
  purchaseDate: string | null;
  purchaseTotal: number | null;
  merchantName: string | null;
  merchantCnpj: string | null;
  balanceAfter: number | null;
  operationType: string | null;
  paymentMethod: string | null;
  paymentReference: string | null;
  paymentReason: string | null;
  cpName: string | null;
  cpDocumentType: string | null;
  cpDocument: string | null;
  cpBank: string | null;
  cpBranch: string | null;
  cpAccount: string | null;
  notSpending: string | null;
  spendAmount: number;
};

// Colunas na ordem de TxRow, com o nome em camelCase.
const COLUMNS: readonly [keyof TxRow, string][] = [
  ['id', 'id'],
  ['accountId', 'account_id'],
  ['kind', 'kind'],
  ['date', 'date'],
  ['pending', 'pending'],
  ['description', 'description'],
  ['descriptionRaw', 'description_raw'],
  ['amount', 'amount'],
  ['inflow', 'inflow'],
  ['categoryName', 'category_name'],
  ['categoryGroup', 'category_group'],
  ['categoryGroupName', 'category_group_name'],
  ['billId', 'bill_id'],
  ['cardLast4', 'card_last4'],
  ['isMine', 'is_mine'],
  ['installmentNumber', 'installment_number'],
  ['installmentTotal', 'installment_total'],
  ['purchaseDate', 'purchase_date'],
  ['purchaseTotal', 'purchase_total'],
  ['merchantName', 'merchant_name'],
  ['merchantCnpj', 'merchant_cnpj'],
  ['balanceAfter', 'balance_after'],
  ['operationType', 'operation_type'],
  ['paymentMethod', 'payment_method'],
  ['paymentReference', 'payment_reference'],
  ['paymentReason', 'payment_reason'],
  ['cpName', 'cp_name'],
  ['cpDocumentType', 'cp_document_type'],
  ['cpDocument', 'cp_document'],
  ['cpBank', 'cp_bank'],
  ['cpBranch', 'cp_branch'],
  ['cpAccount', 'cp_account'],
  ['notSpending', 'not_spending'],
  ['spendAmount', 'spend_amount'],
];

const SELECT = `SELECT ${COLUMNS.map(([k, c]) => (k === c ? c : `${c} AS ${k}`)).join(', ')} FROM transactions`;

type Raw = Omit<TxRow, 'kind' | 'pending' | 'inflow' | 'isMine'> & {
  kind: string;
  pending: number;
  inflow: number;
  isMine: number;
};

function toRow(r: Raw): TxRow {
  return {
    ...r,
    kind: r.kind === 'card' ? 'card' : 'bank',
    pending: r.pending === 1,
    inflow: r.inflow === 1,
    isMine: r.isMine === 1,
  };
}

function bind(t: TxRow): SqlValue[] {
  return COLUMNS.map(([k]) => {
    const v = t[k];
    return typeof v === 'boolean' ? (v ? 1 : 0) : v;
  });
}

async function select(db: Db, where: string, ...params: SqlValue[]): Promise<TxRow[]> {
  const rows = await db.getAllAsync<Raw>(`${SELECT} ${where}`, ...params);
  return rows.map(toRow);
}

export function getTx(db: Db, id: string): Promise<TxRow | null> {
  return select(db, 'WHERE id = ?', id).then((r) => r[0] ?? null);
}

// Lançamentos de uma fatura, mais recente primeiro.
export function txOfBill(db: Db, billId: string): Promise<TxRow[]> {
  return select(db, 'WHERE bill_id = ? ORDER BY date DESC, id', billId);
}

// Extrato de uma conta em [from, to), mais recente primeiro.
export function txOfAccount(db: Db, accountId: string, from: string, to: string): Promise<TxRow[]> {
  return select(
    db,
    'WHERE account_id = ? AND date >= ? AND date < ? ORDER BY date DESC, id',
    accountId,
    from,
    to,
  );
}

export type CategoryTotalRow = { group: string; name: string; amount: number };

// Rosca da fatura: seus gastos por categoria raiz, maior primeiro.
export function categoryTotals(db: Db, billId: string): Promise<CategoryTotalRow[]> {
  return db.getAllAsync<CategoryTotalRow>(
    `SELECT category_group AS "group", category_group_name AS name, ROUND(SUM(spend_amount), 2) AS amount
     FROM transactions WHERE bill_id = ? AND spend_amount > 0
     GROUP BY category_group, category_group_name ORDER BY amount DESC`,
    billId,
  );
}

// O que saiu de cada conta bancária em [from, to), sem o que não é gasto.
export function spentByAccount(
  db: Db,
  from: string,
  to: string,
): Promise<{ accountId: string; spent: number }[]> {
  return db.getAllAsync(
    `SELECT account_id AS accountId, ROUND(SUM(spend_amount), 2) AS spent
     FROM transactions WHERE kind = 'bank' AND date >= ? AND date < ?
     GROUP BY account_id`,
    from,
    to,
  );
}

// Saídas das contas bancárias em [from, to), mais recente primeiro (as que entraram e as que ficaram de fora).
export function bankOutflows(db: Db, from: string, to: string): Promise<TxRow[]> {
  return select(
    db,
    "WHERE kind = 'bank' AND amount < 0 AND date >= ? AND date < ? ORDER BY date DESC, id",
    from,
    to,
  );
}

export type SpendingQuery = {
  month: string; // AAAA-MM: compras das faturas deste mês
  from: string; // [from, to): saídas das contas
  to: string;
  mode: 'recent' | 'top';
  accountIds: readonly string[];
  cardIds: readonly string[];
  limit: number;
};

// Gastos do mês: compras suas nas faturas do mês e saídas das contas que contam.
export function topSpending(db: Db, q: SpendingQuery): Promise<TxRow[]> {
  const order = q.mode === 'top' ? 'spend_amount DESC, date DESC' : 'date DESC, spend_amount DESC';
  return select(
    db,
    `WHERE spend_amount > 0 AND (
       (kind = 'card' AND account_id IN (${placeholders(q.cardIds.length)})
         AND bill_id IN (SELECT id FROM bills WHERE ref_month = ?))
       OR (kind = 'bank' AND account_id IN (${placeholders(q.accountIds.length)}) AND date >= ? AND date < ?)
     ) ORDER BY ${order}, id LIMIT ?`,
    ...(q.cardIds.length ? q.cardIds : ['']),
    q.month,
    ...(q.accountIds.length ? q.accountIds : ['']),
    q.from,
    q.to,
    q.limit,
  );
}

// Soma do que conta nos gastos: das faturas do mês (cartões) e das contas em [from, to).
export async function spentTotals(
  db: Db,
  q: Omit<SpendingQuery, 'mode' | 'limit'>,
): Promise<{ cards: number; accounts: number }> {
  const cards = await db.getFirstAsync<{ v: number | null }>(
    `SELECT ROUND(SUM(COALESCE(mine, amount)), 2) AS v FROM bills
     WHERE ref_month = ? AND card_id IN (${placeholders(q.cardIds.length)})`,
    q.month,
    ...(q.cardIds.length ? q.cardIds : ['']),
  );
  const accounts = await db.getFirstAsync<{ v: number | null }>(
    `SELECT ROUND(SUM(spend_amount), 2) AS v FROM transactions
     WHERE kind = 'bank' AND account_id IN (${placeholders(q.accountIds.length)}) AND date >= ? AND date < ?`,
    ...(q.accountIds.length ? q.accountIds : ['']),
    q.from,
    q.to,
  );
  return { cards: cards?.v ?? 0, accounts: accounts?.v ?? 0 };
}

// Troca os lançamentos de from em diante pelos da sync (pendentes que viraram lançados somem).
export async function replaceFrom(db: Db, from: string, rows: readonly TxRow[]): Promise<void> {
  await db.runAsync('DELETE FROM transactions WHERE date >= ?', from);
  const sql = `INSERT OR REPLACE INTO transactions (${COLUMNS.map(([, c]) => c).join(', ')})
    VALUES (${placeholders(COLUMNS.length)})`;
  for (const t of rows) await db.runAsync(sql, ...bind(t));
}
