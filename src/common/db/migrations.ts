import type { Db } from './types.ts';

// Cada item leva o banco da versão i para i + 1. Só acrescente no fim; nunca edite uma migração antiga.
const MIGRATIONS: readonly string[] = [
  // v1: configurações do app (limite de gastos, ocultar valores).
  `CREATE TABLE IF NOT EXISTS settings (
     key TEXT PRIMARY KEY NOT NULL,
     value TEXT NOT NULL
   );`,
  // v2: nome de exibição e cor de cada cartão e conta (id da Pluggy).
  `CREATE TABLE IF NOT EXISTS display_prefs (
     id TEXT PRIMARY KEY NOT NULL,
     kind TEXT NOT NULL,
     name TEXT,
     color TEXT
   );`,
  // v3: ocultar o cartão ou a conta do Resumo.
  `ALTER TABLE display_prefs ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0;`,
  // v4: dados da sincronização (GET /sync), já resolvidos pelo backend.
  `CREATE TABLE connections (
     id TEXT PRIMARY KEY NOT NULL,
     position INTEGER NOT NULL,
     name TEXT NOT NULL,
     image_url TEXT,
     status TEXT,
     updated_at TEXT
   );
   CREATE TABLE accounts (
     id TEXT PRIMARY KEY NOT NULL,
     position INTEGER NOT NULL,
     connection_id TEXT NOT NULL,
     kind TEXT NOT NULL,
     subtype TEXT,
     name TEXT NOT NULL,
     number TEXT,
     balance REAL NOT NULL,
     currency TEXT,
     institution_name TEXT NOT NULL,
     institution_image_url TEXT,
     institution_color TEXT,
     brand TEXT,
     credit_limit REAL,
     available_limit REAL,
     filter_applies INTEGER NOT NULL DEFAULT 0
   );
   CREATE TABLE bills (
     id TEXT PRIMARY KEY NOT NULL,
     card_id TEXT NOT NULL,
     ref_month TEXT NOT NULL,
     status TEXT NOT NULL,
     due_date TEXT,
     closing_date TEXT,
     amount REAL NOT NULL,
     mine REAL,
     minimum_payment REAL
   );
   CREATE INDEX bills_card ON bills(card_id);
   CREATE INDEX bills_month ON bills(ref_month);
   CREATE TABLE transactions (
     id TEXT PRIMARY KEY NOT NULL,
     account_id TEXT NOT NULL,
     kind TEXT NOT NULL,
     date TEXT NOT NULL,
     pending INTEGER NOT NULL DEFAULT 0,
     description TEXT NOT NULL,
     description_raw TEXT,
     amount REAL NOT NULL,
     inflow INTEGER NOT NULL,
     category_name TEXT NOT NULL,
     category_group TEXT NOT NULL,
     category_group_name TEXT NOT NULL,
     bill_id TEXT,
     card_last4 TEXT,
     is_mine INTEGER NOT NULL DEFAULT 1,
     installment_number INTEGER,
     installment_total INTEGER,
     purchase_date TEXT,
     purchase_total REAL,
     merchant_name TEXT,
     merchant_cnpj TEXT,
     balance_after REAL,
     operation_type TEXT,
     payment_method TEXT,
     payment_reference TEXT,
     payment_reason TEXT,
     cp_name TEXT,
     cp_document_type TEXT,
     cp_document TEXT,
     cp_bank TEXT,
     cp_branch TEXT,
     cp_account TEXT,
     not_spending TEXT,
     spend_amount REAL NOT NULL DEFAULT 0
   );
   CREATE INDEX transactions_account_date ON transactions(account_id, date);
   CREATE INDEX transactions_bill ON transactions(bill_id);
   CREATE INDEX transactions_date ON transactions(date);
   CREATE TABLE sync_state (
     id INTEGER PRIMARY KEY CHECK (id = 1),
     last_synced_at TEXT NOT NULL,
     oldest_date TEXT NOT NULL,
     rules_version INTEGER NOT NULL
   );`,
];

export const DB_VERSION = MIGRATIONS.length;

// Aplica as migrações que faltam, guardando a versão em PRAGMA user_version.
export async function migrate(db: Db): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  if (version >= DB_VERSION) return;
  if (version === 0) await db.execAsync('PRAGMA journal_mode = WAL;');
  while (version < DB_VERSION) {
    const sql = MIGRATIONS[version];
    const next = version + 1;
    await db.withTransactionAsync(async () => {
      if (sql) await db.execAsync(sql);
      await db.execAsync(`PRAGMA user_version = ${next}`);
    });
    version = next;
  }
}
