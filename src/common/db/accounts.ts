// Contas bancárias e cartões, na ordem em que vieram da sync. Arquivo puro.
import type { Db } from './types.ts';

export type AccountKind = 'bank' | 'card';

export type AccountRow = {
  id: string;
  connectionId: string;
  kind: AccountKind;
  subtype: string | null;
  name: string;
  number: string | null;
  balance: number;
  currency: string | null;
  institutionName: string;
  institutionImageUrl: string | null;
  institutionColor: string | null;
  brand: string | null;
  creditLimit: number | null;
  availableLimit: number | null;
  filterApplies: boolean;
};

type Raw = Omit<AccountRow, 'kind' | 'filterApplies'> & { kind: string; filterApplies: number };

const SELECT = `SELECT id, connection_id AS connectionId, kind, subtype, name, number, balance, currency,
  institution_name AS institutionName, institution_image_url AS institutionImageUrl,
  institution_color AS institutionColor, brand, credit_limit AS creditLimit,
  available_limit AS availableLimit, filter_applies AS filterApplies
  FROM accounts`;

function toRow(r: Raw): AccountRow {
  return { ...r, kind: r.kind === 'card' ? 'card' : 'bank', filterApplies: r.filterApplies === 1 };
}

export async function listAccounts(db: Db, kind?: AccountKind): Promise<AccountRow[]> {
  const rows = kind
    ? await db.getAllAsync<Raw>(`${SELECT} WHERE kind = ? ORDER BY position`, kind)
    : await db.getAllAsync<Raw>(`${SELECT} ORDER BY position`);
  return rows.map(toRow);
}

export async function getAccount(db: Db, id: string): Promise<AccountRow | null> {
  const r = await db.getFirstAsync<Raw>(`${SELECT} WHERE id = ?`, id);
  return r ? toRow(r) : null;
}

// Substitui todas as contas. Numa sync curta (keepFilter), filter_applies não volta de 1 para 0:
// a janela de 2 meses pode não ter nenhuma compra com final seu. Só a sync completa recalcula.
export async function replaceAccounts(
  db: Db,
  rows: readonly AccountRow[],
  keepFilter: boolean,
): Promise<void> {
  const old = keepFilter
    ? await db.getAllAsync<{ id: string; f: number }>('SELECT id, filter_applies AS f FROM accounts')
    : [];
  const had = new Set(old.filter((o) => o.f === 1).map((o) => o.id));
  await db.runAsync('DELETE FROM accounts');
  for (const [i, a] of rows.entries()) {
    await db.runAsync(
      `INSERT INTO accounts (id, position, connection_id, kind, subtype, name, number, balance, currency,
         institution_name, institution_image_url, institution_color, brand, credit_limit,
         available_limit, filter_applies)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      a.id,
      i,
      a.connectionId,
      a.kind,
      a.subtype,
      a.name,
      a.number,
      a.balance,
      a.currency,
      a.institutionName,
      a.institutionImageUrl,
      a.institutionColor,
      a.brand,
      a.creditLimit,
      a.availableLimit,
      a.filterApplies || had.has(a.id) ? 1 : 0,
    );
  }
}
