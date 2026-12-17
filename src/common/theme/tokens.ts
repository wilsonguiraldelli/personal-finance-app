// Cores do tema (design system Liquid Native + tema do App Financeiro). Claro e escuro seguem o celular.

export type Scheme = 'light' | 'dark';

export type Palette = {
  bg: string;
  bg2: string;
  label: string;
  label2: string;
  label3: string;
  separator: string;
  fill3: string;
  pressed: string;
  // Amarelo: cor principal (preenchimentos). accentText = versão legível para texto e ícones.
  accent: string;
  accentText: string;
  onAccent: string;
  accentSoft: string;
  // Cards em vidro.
  cardGlass: string;
  cardEdge: string;
  // Android não desfoca: fundo translúcido no lugar do vidro.
  cardFallback: string;
  // Cards de totais: vidro com um tom dourado leve.
  highlightTint: readonly [string, string];
  highlightEdge: string;
  scrim: string;
  red: string;
  orange: string;
  yellow: string;
  green: string;
  mint: string;
  teal: string;
  cyan: string;
  blue: string;
  indigo: string;
  purple: string;
  pink: string;
  brown: string;
  gray: string;
};

export const palettes: Record<Scheme, Palette> = {
  light: {
    bg: '#F2F2F7',
    bg2: '#FFFFFF',
    label: '#000000',
    label2: 'rgba(60,60,67,0.6)',
    label3: 'rgba(60,60,67,0.3)',
    separator: 'rgba(60,60,67,0.29)',
    fill3: 'rgba(118,118,128,0.12)',
    pressed: 'rgba(0,0,0,0.05)',
    accent: '#FFC200',
    accentText: '#8A6400',
    onAccent: '#1F1600',
    accentSoft: 'rgba(255,194,0,0.16)',
    cardGlass: 'rgba(255,255,255,0.58)',
    cardEdge: 'rgba(0,0,0,0.06)',
    cardFallback: 'rgba(255,255,255,0.92)',
    highlightTint: ['rgba(255,255,255,0.88)', 'rgba(255,255,255,0.66)'],
    highlightEdge: 'rgba(0,0,0,0.08)',
    scrim: 'rgba(0,0,0,0.2)',
    red: '#FF383C',
    orange: '#FF8D28',
    yellow: '#FFCC00',
    green: '#34C759',
    mint: '#00C8B3',
    teal: '#00C3D0',
    cyan: '#00C0E8',
    blue: '#0088FF',
    indigo: '#6155F5',
    purple: '#CB30E0',
    pink: '#FF2D55',
    brown: '#AC7F5E',
    gray: '#8E8E93',
  },
  dark: {
    bg: '#000000',
    bg2: '#1C1C1E',
    label: '#FFFFFF',
    label2: 'rgba(235,235,245,0.6)',
    label3: 'rgba(235,235,245,0.3)',
    separator: 'rgba(84,84,88,0.6)',
    fill3: 'rgba(118,118,128,0.24)',
    pressed: 'rgba(255,255,255,0.08)',
    accent: '#FFCC00',
    accentText: '#FFCC00',
    onAccent: '#1F1600',
    accentSoft: 'rgba(255,204,0,0.18)',
    cardGlass: 'rgba(255,255,255,0.075)',
    cardEdge: 'rgba(255,255,255,0.10)',
    cardFallback: 'rgba(28,28,30,0.94)',
    highlightTint: ['rgba(255,255,255,0.16)', 'rgba(255,255,255,0.07)'],
    highlightEdge: 'rgba(255,255,255,0.20)',
    scrim: 'rgba(0,0,0,0.48)',
    red: '#FF4245',
    orange: '#FF9230',
    yellow: '#FFD600',
    green: '#30D158',
    mint: '#00DAC3',
    teal: '#00D2E0',
    cyan: '#3CD3FE',
    blue: '#0091FF',
    indigo: '#6D7CFF',
    purple: '#DB34F2',
    pink: '#FF375F',
    brown: '#B78A66',
    gray: '#8E8E93',
  },
};

export const space = { 2: 2, 4: 4, 8: 8, 12: 12, 16: 16, 20: 20, 24: 24, 32: 32, 48: 48 } as const;
export const radius = { sm: 8, md: 14, lg: 26, xl: 34, capsule: 999 } as const;
export const margin = 16;
export const rowMin = 52;
