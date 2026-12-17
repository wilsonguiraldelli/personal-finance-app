import { Text as RNText, type TextProps } from 'react-native';

import type { TypeName } from '@/common/theme/typography';
import { useTheme } from '@/common/theme/useTheme';

type Props = TextProps & { variant?: TypeName; muted?: boolean; tone?: string; num?: boolean };

// Texto com a escala tipográfica e a cor do tema. num = algarismos tabulares (valores).
export function Text({ variant = 'body', muted, tone, num, style, ...rest }: Props) {
  const { c, type } = useTheme();
  return (
    <RNText
      {...rest}
      style={[
        type[variant],
        { color: tone ?? (muted ? c.label2 : c.label) },
        num && { fontVariant: ['tabular-nums'] },
        style,
      ]}
    />
  );
}
