import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import { migrate } from './migrations';

const DB_NAME = 'financeiro.db';

let db: SQLiteDatabase | null = null;
let ready: Promise<SQLiteDatabase> | null = null;

// Banco local do app (um arquivo só, aberto uma vez).
export function openDatabase(): SQLiteDatabase {
  db ??= openDatabaseSync(DB_NAME);
  return db;
}

// Banco aberto e com as migrações aplicadas. Pode ser chamado várias vezes.
export function getDatabase(): Promise<SQLiteDatabase> {
  ready ??= (async () => {
    const conn = openDatabase();
    await migrate(conn);
    return conn;
  })().catch((e: unknown) => {
    ready = null;
    throw e;
  });
  return ready;
}
