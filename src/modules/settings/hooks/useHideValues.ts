import { useSaveSetting, useSetting } from '@/common/db/useSetting';

// "Ocultar valores" (botão de olho no Resumo), salvo no SQLite. Vale para todas as telas.
export function useHideValues(): { hidden: boolean; toggle: () => void } {
  const { data } = useSetting('hide_values');
  const save = useSaveSetting('hide_values');
  const hidden = data === '1';
  return { hidden, toggle: () => save.mutate(hidden ? '0' : '1') };
}
