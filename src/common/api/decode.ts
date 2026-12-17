// Leitura defensiva do JSON da API (unknown): campos ausentes viram valores neutros. Arquivo puro.
export type Obj = Record<string, unknown>;

export class DecodeError extends Error {}

export function obj(v: unknown, what: string): Obj {
  if (v !== null && typeof v === 'object' && !Array.isArray(v)) return v as Obj;
  throw new DecodeError(`Resposta inesperada do servidor (${what})`);
}

export function arr<T>(v: unknown, item: (x: unknown) => T): T[] {
  return Array.isArray(v) ? v.map(item) : [];
}

export function str(v: unknown): string {
  return typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';
}

export function strOrNull(v: unknown): string | null {
  const s = str(v);
  return s ? s : null;
}

export function num(v: unknown): number {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) return Number(v);
  return 0;
}

export function numOrNull(v: unknown): number | null {
  return v == null || v === '' ? null : num(v);
}

export function bool(v: unknown): boolean {
  return v === true;
}
