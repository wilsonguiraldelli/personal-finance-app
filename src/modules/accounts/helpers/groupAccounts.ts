// Contas agrupadas por tipo, na ordem da tela Contas. Arquivo puro.
import type { BankAccount } from '@/common/types/api';

const GROUPS = [
  { title: 'Conta corrente', match: (s: string) => s === 'CHECKING_ACCOUNT' },
  { title: 'Poupança', match: (s: string) => s === 'SAVINGS_ACCOUNT' },
  { title: 'Outras', match: (s: string) => s !== 'CHECKING_ACCOUNT' && s !== 'SAVINGS_ACCOUNT' },
] as const;

export function groupAccounts(accounts: readonly BankAccount[]): { title: string; items: BankAccount[] }[] {
  return GROUPS.map((g) => ({ title: g.title, items: accounts.filter((a) => g.match(a.subtype)) })).filter(
    (g) => g.items.length > 0,
  );
}

export function subtypeLabel(subtype: string): string {
  if (subtype === 'CHECKING_ACCOUNT') return 'Conta corrente';
  if (subtype === 'SAVINGS_ACCOUNT') return 'Poupança';
  return 'Conta';
}
