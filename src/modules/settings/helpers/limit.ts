// Limites de gastos mensais: um para os cartões e outro para as contas. Arquivo puro.
import { round2 } from '../../../common/helpers/math.ts';
import { formatBRL } from '../../../common/utils/money.ts';

export type LimitKind = 'cards' | 'accounts';

// O limite dos cartões continua na chave antiga, para manter o valor que já estava salvo.
export function limitSettingKey(kind: LimitKind): 'spending_limit' | 'accounts_spending_limit' {
  return kind === 'cards' ? 'spending_limit' : 'accounts_spending_limit';
}

export const LIMIT_COPY: Record<
  LimitKind,
  { label: string; title: string; question: string; presets: readonly number[] }
> = {
  cards: {
    label: 'Cartões',
    title: 'Limite dos cartões',
    question: 'Quanto você quer gastar nos seus cartões por mês?',
    presets: [3000, 5000, 8000, 10000],
  },
  accounts: {
    label: 'Contas',
    title: 'Limite das contas',
    question: 'Quanto pode sair das suas contas por mês, sem contar transferências entre elas?',
    presets: [1000, 2000, 3000, 5000],
  },
};

export type LimitStatus =
  | { kind: 'unset' }
  | { kind: 'ok' | 'warning' | 'over'; remaining: number; pct: number; perDay: number | null };

// Aviso acima de 75% do limite (barra laranja); a barra fica vermelha acima de 95%.
export const WARNING_SHARE = 0.75;

// limit = limite do mês; spent = meus gastos do mês; daysLeft = dias que faltam, contando hoje.
export function limitStatus(limit: number | null, spent: number, daysLeft: number): LimitStatus {
  if (limit == null || !(limit > 0)) return { kind: 'unset' };
  const remaining = round2(limit - spent);
  const pct = spent / limit;
  const kind = spent > limit ? 'over' : pct > WARNING_SHARE ? 'warning' : 'ok';
  const perDay = kind === 'over' || daysLeft <= 0 ? null : round2(remaining / daysLeft);
  return { kind, remaining, pct, perDay };
}

// Texto de ajuda do formulário do limite.
export function limitHint(
  draft: number | null,
  spent: number | null,
  daysLeft: number,
  endLabel: string,
): string {
  if (draft == null || spent == null)
    return `O app avisa quando você passar de ${WARNING_SHARE * 100}% do limite.`;
  const rest = round2(draft - spent);
  if (rest < 0) return `Você já gastou ${formatBRL(spent)} este mês, acima desse limite.`;
  if (daysLeft <= 0) return `Com esse limite, sobram ${formatBRL(rest)} este mês.`;
  return `Com esse limite, sobram ${formatBRL(rest)}, cerca de ${formatBRL(rest / daysLeft)} por dia até ${endLabel}.`;
}
