// Banco em memória para os testes de SQL (node:sqlite), já com as migrações. Só para testes.
import { DatabaseSync } from 'node:sqlite';

import { migrate } from './migrations.ts';
import type { Db, SqlValue } from './types.ts';

// node:sqlite devolve objetos sem protótipo; o expo-sqlite, objetos comuns.
function plain<T>(row: object): T {
  return { ...row } as T;
}

export async function testDb(): Promise<Db> {
  const raw = new DatabaseSync(':memory:');
  const db: Db = {
    getAllAsync: <T>(sql: string, ...params: SqlValue[]) =>
      Promise.resolve(
        raw
          .prepare(sql)
          .all(...params)
          .map((r) => plain<T>(r)),
      ),
    getFirstAsync: <T>(sql: string, ...params: SqlValue[]) => {
      const r = raw.prepare(sql).get(...params);
      return Promise.resolve(r ? plain<T>(r) : null);
    },
    runAsync: (sql: string, ...params: SqlValue[]) =>
      Promise.resolve({ changes: Number(raw.prepare(sql).run(...params).changes) }),
    execAsync: (sql: string) => Promise.resolve(raw.exec(sql)),
    withTransactionAsync: async (task: () => Promise<void>) => {
      raw.exec('BEGIN');
      try {
        await task();
        raw.exec('COMMIT');
      } catch (e) {
        raw.exec('ROLLBACK');
        throw e;
      }
    },
  };
  await migrate(db);
  return db;
}
