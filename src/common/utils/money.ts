// Formatação de dinheiro em reais. Feita à mão (sem Intl) para dar o mesmo resultado
// no Hermes e no Node, e sem espaço inquebrável. Arquivo puro.

export const HIDDEN_MONEY = 'R$ ••••';

function groupThousands(int: string): string {
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// 3874.12 → "R$ 3.874,12"; negativo → "-R$ 50,50".
export function formatBRL(v: number, hidden = false): string {
  if (hidden) return HIDDEN_MONEY;
  const cents = Math.round(Math.abs(v) * 100);
  const int = groupThousands(String(Math.floor(cents / 100)));
  const dec = String(cents % 100).padStart(2, '0');
  return `${v < 0 && cents > 0 ? '-' : ''}R$ ${int},${dec}`;
}

// 3874.9 → "R$ 3.875" (minicartões e resumos).
export function formatBRLShort(v: number, hidden = false): string {
  if (hidden) return HIDDEN_MONEY;
  const r = Math.round(Math.abs(v));
  return `${v < 0 && r > 0 ? '-' : ''}R$ ${groupThousands(String(r))}`;
}

// "12.000" → 12000; "1.234,56" → 1234.56. Só aceita valores maiores que zero.
export function parseMoney(text: string): number | null {
  const s = text.replace(/R\$/i, '').replace(/\s/g, '');
  if (!s || s.includes('-')) return null;
  let normalized: string | null = null;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s) || /^\d+(,\d{1,2})?$/.test(s)) {
    normalized = s.replace(/\./g, '').replace(',', '.');
  } else if (/^\d+\.\d{1,2}$/.test(s)) {
    normalized = s;
  }
  if (normalized == null) return null;
  const v = Number(normalized);
  return Number.isFinite(v) && v > 0 ? v : null;
}

// Valor para o campo de texto do formulário: 12000 → "12.000"; 950.5 → "950,50".
export function moneyInput(v: number): string {
  const cents = Math.round(v * 100);
  const int = groupThousands(String(Math.floor(cents / 100)));
  return cents % 100 === 0 ? int : `${int},${String(cents % 100).padStart(2, '0')}`;
}
