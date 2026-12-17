// Datas da API vêm como "AAAA-MM-DD" (ou ISO completo): lemos os números direto, sem fuso.
// Arquivo puro.

const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
] as const;
const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'] as const;

const pad = (n: number) => String(n).padStart(2, '0');
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function parts(iso: string): [number, number, number] {
  const [y = 0, m = 1, d = 1] = iso.slice(0, 10).split('-').map(Number);
  return [y, m, d];
}

function monthParts(month: string): [number, number] {
  const [y = 0, m = 1] = month.split('-').map(Number);
  return [y, m];
}

// "2026-12" → "dezembro"
export function monthName(month: string): string {
  return MONTHS[monthParts(month)[1] - 1] ?? '';
}

// "2027-01" → "Janeiro 27"
export function monthLabel(month: string): string {
  const [y] = monthParts(month);
  return `${cap(monthName(month))} ${String(y).slice(2)}`;
}

// Date → "2026-12"
export function isoMonth(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

// Date → "2026-12-16" (data local)
export function isoDate(d: Date): string {
  return `${isoMonth(d)}-${pad(d.getDate())}`;
}

// Soma n meses a "AAAA-MM".
export function addMonths(month: string, n: number): string {
  const [y, m] = monthParts(month);
  return isoMonth(new Date(y, m - 1 + n, 1));
}

// "2027-01-08" → "08/01"
export function shortDate(iso: string): string {
  const [, m, d] = parts(iso);
  return `${pad(d)}/${pad(m)}`;
}

// "2027-01-08" → "08/01/2027"
export function fullDate(iso: string): string {
  const [y, m, d] = parts(iso);
  return `${pad(d)}/${pad(m)}/${y}`;
}

// Dias que faltam no mês, contando hoje.
export function daysLeftInMonth(today: Date): number {
  const last = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  return last - today.getDate() + 1;
}

// Último dia do mês de "today", como "31/12".
export function endOfMonthLabel(today: Date): string {
  const last = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  return `${pad(last.getDate())}/${pad(last.getMonth() + 1)}`;
}

// "Hoje", "Ontem" ou "Sábado, 28 de novembro".
export function dayHeader(iso: string, today: Date): string {
  const day = iso.slice(0, 10);
  if (day === isoDate(today)) return 'Hoje';
  const y = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (day === isoDate(y)) return 'Ontem';
  const [yy, m, d] = parts(day);
  const wd = new Date(Date.UTC(yy, m - 1, d)).getUTCDay();
  return `${WEEKDAYS[wd] ?? ''}, ${d} de ${MONTHS[m - 1] ?? ''}`;
}

// "Hoje", "Ontem" ou "28 nov" (linhas de compra).
export function shortDay(iso: string, today: Date): string {
  const h = dayHeader(iso, today);
  if (h === 'Hoje' || h === 'Ontem') return h;
  const [, m, d] = parts(iso);
  return `${d} ${(MONTHS[m - 1] ?? '').slice(0, 3)}`;
}

// "há 5 min", "há 3 h", "há 2 dias"
export function timeAgo(iso: string | null, now: Date): string {
  if (!iso) return 'sem atualização';
  const diff = Math.max(0, now.getTime() - new Date(iso).getTime());
  const min = Math.round(diff / 60000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const days = Math.round(h / 24);
  return `há ${days} ${days === 1 ? 'dia' : 'dias'}`;
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

// Período de um mês (AAAA-MM) para consultas: [from, to).
export function monthRange(month: string): { from: string; to: string } {
  return { from: `${month}-01`, to: `${addMonths(month, 1)}-01` };
}
