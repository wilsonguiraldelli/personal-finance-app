// Tipos mínimos de node:test e node:assert/strict para os testes de lógica pura (`npm test`).
// Evita instalar @types/node só para isso; cobre apenas o que os testes usam.
declare module 'node:test' {
  export function test(name: string, fn: () => void | Promise<void>): Promise<void>;
}

declare module 'node:assert/strict' {
  interface StrictAssert {
    equal<T>(actual: T, expected: T, message?: string): void;
    notEqual<T>(actual: T, expected: T, message?: string): void;
    deepEqual<T>(actual: T, expected: T, message?: string): void;
    ok<T>(value: T, message?: string): asserts value;
    throws(fn: () => void, message?: string): void;
    rejects(p: Promise<unknown>, message?: string): Promise<void>;
  }
  const assert: StrictAssert;
  export default assert;
}

// node:sqlite (nativo do Node 22.13+), só nos testes de SQL via common/db/testDb.ts.
declare module 'node:sqlite' {
  type SqlParam = string | number | null;
  interface StatementSync {
    all(...params: SqlParam[]): Record<string, SqlParam>[];
    get(...params: SqlParam[]): Record<string, SqlParam> | undefined;
    run(...params: SqlParam[]): { changes: number | bigint };
  }
  export class DatabaseSync {
    constructor(path: string);
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
  }
}
