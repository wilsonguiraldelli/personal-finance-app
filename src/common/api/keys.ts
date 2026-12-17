import type { SettingKey } from '@/common/db/settings';

// Tudo o que vem do SQLite da sincronização fica sob ['db']: a sync invalida esse prefixo.
export const DB_KEY = ['db'] as const;

// Chaves das queries do TanStack Query, num lugar só.
export const queryKeys = {
  accounts: ['db', 'accounts'] as const,
  accountStatement: (id: string, month: string) => ['db', 'accounts', id, month] as const,
  accountsSpending: (month: string) => ['db', 'accounts_spending', month] as const,
  cards: ['db', 'cards'] as const,
  cardStatement: (id: string, bill: string) => ['db', 'cards', id, bill] as const,
  monthSpending: (month: string, mode: string, ids: readonly string[]) =>
    ['db', 'month_spending', month, mode, ...ids] as const,
  limitSpent: (month: string, ids: readonly string[]) => ['db', 'limit_spent', month, ...ids] as const,
  syncState: ['db', 'sync_state'] as const,
  settings: (key: SettingKey) => ['settings', key] as const,
  displayPrefs: ['display_prefs'] as const,
  credentials: ['credentials'] as const,
};
