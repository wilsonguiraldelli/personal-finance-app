import { createContext, type ReactNode, useEffect, useMemo } from 'react';
import { Appearance, useColorScheme } from 'react-native';

import { resolveScheme } from './themeMode';
import { palettes, type Palette, type Scheme } from './tokens';
import { typography, type Typography } from './typography';
import { useThemeMode } from './useThemeMode';

export type Theme = { scheme: Scheme; c: Palette; type: Typography };

const themeFor = (scheme: Scheme): Theme => ({ scheme, c: palettes[scheme], type: typography });

export const ThemeContext = createContext<Theme>(themeFor('dark'));

// Tema claro ou escuro: o escolhido no Perfil, ou o do celular no automático.
// Appearance também troca o tema dos elementos nativos (cabeçalho, teclado, alertas).
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { mode } = useThemeMode();
  const system = useColorScheme();
  useEffect(() => {
    Appearance.setColorScheme(mode);
  }, [mode]);
  const scheme: Scheme = resolveScheme(mode, system);
  const value = useMemo(() => themeFor(scheme), [scheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
