import { useSaveSetting, useSetting } from '@/common/db/useSetting';

import { parseThemeMode, type ThemeMode } from './themeMode';

// Tema escolhido no Perfil, salvo no SQLite.
export function useThemeMode(): { mode: ThemeMode; setMode: (m: ThemeMode) => void; isLoading: boolean } {
  const q = useSetting('theme_mode');
  const save = useSaveSetting('theme_mode');
  return {
    mode: parseThemeMode(q.data),
    setMode: (m) => save.mutate(m === 'auto' ? null : m),
    isLoading: q.isPending,
  };
}
