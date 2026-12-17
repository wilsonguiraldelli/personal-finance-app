import { Platform, type TextStyle } from 'react-native';

// Escala tipográfica do iOS (HIG), a mesma do design system. A cor vem do componente Text.
const rounded = Platform.select({ ios: 'ui-rounded', default: undefined });
export const mono = Platform.select({ ios: 'ui-monospace', default: 'monospace' });

const t = (
  fontSize: number,
  lineHeight: number,
  fontWeight: TextStyle['fontWeight'],
  letterSpacing: number,
): TextStyle => ({ fontSize, lineHeight, fontWeight, letterSpacing });

export const typography = {
  largeTitle: t(34, 41, '700', 0.4),
  title1: t(28, 34, '700', 0.38),
  title2: t(22, 28, '700', -0.26),
  title3: t(20, 25, '600', -0.45),
  headline: t(17, 22, '600', -0.43),
  body: t(17, 22, '400', -0.43),
  bodyBold: t(17, 22, '600', -0.43),
  callout: t(16, 21, '400', -0.31),
  subheadline: t(15, 20, '400', -0.23),
  subheadlineBold: t(15, 20, '600', -0.23),
  footnote: t(13, 18, '400', -0.08),
  footnoteBold: t(13, 18, '600', -0.08),
  caption: t(12, 16, '400', 0),
  captionBold: t(12, 16, '600', 0),
  // Valores em destaque, com a fonte arredondada do sistema.
  hero: { ...t(48, 56, '700', -0.5), fontFamily: rounded },
  amount: { ...t(36, 42, '700', -0.8), fontFamily: rounded },
  amountSm: { ...t(22, 28, '700', -0.4), fontFamily: rounded },
} satisfies Record<string, TextStyle>;

export type Typography = typeof typography;
export type TypeName = keyof Typography;
