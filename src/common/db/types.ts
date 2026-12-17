// O que as consultas usam do banco. O SQLiteDatabase do expo-sqlite atende;
// nos testes, testDb.ts adapta o node:sqlite. Arquivo puro.
export type SqlValue = string | number | null;

export interface Db {
  getAllAsync<T>(sql: string, ...params: SqlValue[]): Promise<T[]>;
  getFirstAsync<T>(sql: string, ...params: SqlValue[]): Promise<T | null>;
  runAsync(sql: string, ...params: SqlValue[]): Promise<{ changes: number }>;
  execAsync(sql: string): Promise<void>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

// "?, ?, ?" para um IN com n valores (n ≥ 1; com lista vazia use um filtro que não casa nada).
export function placeholders(n: number): string {
  return Array.from({ length: Math.max(n, 1) }, () => '?').join(', ');
}
