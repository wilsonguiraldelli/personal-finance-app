// Tema escolhido no Perfil: automático (segue o celular), claro ou escuro. Arquivo puro.
export type ThemeMode = 'auto' | 'light' | 'dark';

export const THEME_MODES: readonly { id: ThemeMode; label: string }[] = [
  { id: 'auto', label: 'Automático' },
  { id: 'light', label: 'Claro' },
  { id: 'dark', label: 'Escuro' },
];

// Valor salvo no SQLite → modo; qualquer outra coisa (ou nada salvo) é automático.
export function parseThemeMode(v: string | null | undefined): ThemeMode {
  return v === 'light' || v === 'dark' ? v : 'auto';
}

// Esquema usado nas telas: o escolhido, ou o do celular no automático (sem informação, escuro).
export function resolveScheme(mode: ThemeMode, system: string | null | undefined): 'light' | 'dark' {
  if (mode !== 'auto') return mode;
  return system === 'light' ? 'light' : 'dark';
}
