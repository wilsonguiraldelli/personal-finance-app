// Faturas dos cartões. A aberta tem id "<cardId>:open". Arquivo puro.
import type { Db } from './types.ts';

export type BillRowStatus = 'OPEN' | 'CLOSED' | 'PAST';

export type BillRow = {
  id: string;
  cardId: string;
  refMonth: string;
  status: BillRowStatus;
  dueDate: string | null;
  closingDate: string | null;
  amount: number;
  // Só os seus gastos. Na gravação, null mantém o valor antigo (ou o total, se não havia).
  mine: number | null;
  minimumPayment: number | null;
};

const SELECT = `SELECT id, card_id AS cardId, ref_month AS refMonth, status, due_date AS dueDate,
  closing_date AS closingDate, amount, COALESCE(mine, amount) AS mine, minimum_payment AS minimumPayment
  FROM bills`;

type Raw = Omit<BillRow, 'status'> & { status: string };

function toRow(r: Raw): BillRow {
  const status: BillRowStatus = r.status === 'OPEN' ? 'OPEN' : r.status === 'PAST' ? 'PAST' : 'CLOSED';
  return { ...r, status };
}

// Faturas de um cartão: a aberta primeiro, depois por vencimento, mais recente primeiro.
export async function billsOfCard(db: Db, cardId: string): Promise<BillRow[]> {
  const rows = await db.getAllAsync<Raw>(
    `${SELECT} WHERE card_id = ? ORDER BY status = 'OPEN' DESC, due_date DESC`,
    cardId,
  );
  return rows.map(toRow);
}

export async function billsOfMonth(db: Db, refMonth: string): Promise<BillRow[]> {
  const rows = await db.getAllAsync<Raw>(`${SELECT} WHERE ref_month = ?`, refMonth);
  return rows.map(toRow);
}

export async function getBill(db: Db, id: string): Promise<BillRow | null> {
  const r = await db.getFirstAsync<Raw>(`${SELECT} WHERE id = ?`, id);
  return r ? toRow(r) : null;
}

// Insere ou atualiza. mine = COALESCE(novo, antigo, total): fatura antiga numa sync curta mantém o valor.
export async function upsertBills(db: Db, rows: readonly BillRow[]): Promise<void> {
  for (const b of rows) {
    await db.runAsync(
      `INSERT INTO bills (id, card_id, ref_month, status, due_date, closing_date, amount, mine, minimum_payment)
       VALUES (?, ?, ?, ?, ?, ?, ?, COALESCE(?, ?), ?)
       ON CONFLICT(id) DO UPDATE SET
         card_id = excluded.card_id, ref_month = excluded.ref_month, status = excluded.status,
         due_date = excluded.due_date, closing_date = excluded.closing_date, amount = excluded.amount,
         mine = COALESCE(?, bills.mine, excluded.amount), minimum_payment = excluded.minimum_payment`,
      b.id,
      b.cardId,
      b.refMonth,
      b.status,
      b.dueDate,
      b.closingDate,
      b.amount,
      b.mine,
      b.amount,
      b.minimumPayment,
      b.mine,
    );
  }
}
