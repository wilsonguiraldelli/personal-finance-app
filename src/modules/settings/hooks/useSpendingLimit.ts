import { useSaveSetting, useSetting } from '@/common/db/useSetting';

import { type LimitKind, limitSettingKey } from '../helpers/limit';

// Limite de gastos mensal (R$) dos cartões ou das contas, salvo no SQLite. null = não definido.
export function useSpendingLimit(kind: LimitKind): {
  limit: number | null;
  save: (v: number) => Promise<void>;
  isLoading: boolean;
} {
  const key = limitSettingKey(kind);
  const q = useSetting(key);
  const mutation = useSaveSetting(key);
  const parsed = q.data == null ? null : Number(q.data);
  const limit = parsed != null && Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  return {
    limit,
    save: async (v: number) => {
      await mutation.mutateAsync(String(v));
    },
    isLoading: q.isPending,
  };
}
