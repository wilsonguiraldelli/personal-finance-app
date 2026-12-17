// Estilo do cartão de cada banco (cores do canvas). Arquivo puro.

export type BankKey = 'nubank' | 'c6' | 'bradesco' | 'porto' | 'other';

export type BankStyle = {
  gradient: readonly [string, string, string];
  wordmark: string;
  wmSize: number;
  wmWeight: '500' | '600' | '700' | '800';
  wmLetterSpacing: number;
  wmUppercase: boolean;
  wmColor: string;
  // Cor sólida do banco: avatar, bolinhas e barras.
  dot: string;
};

const STYLES: Record<Exclude<BankKey, 'other'>, BankStyle> = {
  nubank: {
    gradient: ['#a442ec', '#820ad1', '#5a0793'],
    wordmark: 'nubank',
    wmSize: 22,
    wmWeight: '800',
    wmLetterSpacing: -0.6,
    wmUppercase: false,
    wmColor: '#ffffff',
    dot: '#9b3be6',
  },
  c6: {
    gradient: ['#1a1a1a', '#0a0a0a', '#000000'],
    wordmark: 'C6 Bank',
    wmSize: 17,
    wmWeight: '700',
    wmLetterSpacing: 2,
    wmUppercase: true,
    wmColor: '#f2f2f2',
    dot: '#000000',
  },
  bradesco: {
    gradient: ['#f0294f', '#cc092f', '#860520'],
    wordmark: 'bradesco',
    wmSize: 21,
    wmWeight: '700',
    wmLetterSpacing: -0.3,
    wmUppercase: false,
    wmColor: '#ffffff',
    dot: '#e01b43',
  },
  porto: {
    gradient: ['#3d86ff', '#0a4fd1', '#062c7a'],
    wordmark: 'porto bank',
    wmSize: 20,
    wmWeight: '600',
    wmLetterSpacing: 0.2,
    wmUppercase: false,
    wmColor: '#ffffff',
    dot: '#2f7bff',
  },
};

const OTHER: BankStyle = {
  gradient: ['#5a5a60', '#36363b', '#1c1c1f'],
  wordmark: '',
  wmSize: 18,
  wmWeight: '700',
  wmLetterSpacing: 0,
  wmUppercase: false,
  wmColor: '#ffffff',
  dot: '#636366',
};

// "Todas as faturas": grafite com o nome em dourado.
export const ALL_CARDS_STYLE: BankStyle = {
  gradient: ['#2c2c2f', '#161618', '#0a0a0b'],
  wordmark: 'Todas',
  wmSize: 13,
  wmWeight: '700',
  wmLetterSpacing: 1.5,
  wmUppercase: true,
  wmColor: '#e3c172',
  dot: '#d9b25c',
};

export function bankKey(name: string): BankKey {
  const n = name.toLowerCase();
  if (/nubank|\bnu\b/.test(n)) return 'nubank';
  if (/\bc6\b/.test(n)) return 'c6';
  if (/bradesco/.test(n)) return 'bradesco';
  if (/porto/.test(n)) return 'porto';
  return 'other';
}

// Banco desconhecido usa o estilo neutro com o nome da instituição como marca.
export function bankStyle(key: BankKey, fallbackName = ''): BankStyle {
  if (key === 'other') return { ...OTHER, wordmark: fallbackName };
  return STYLES[key];
}

// Cor de avatar de banco sem estilo próprio: sempre a mesma para o mesmo nome.
const AVATAR = ['#6d7cff', '#00a8b5', '#ff375f', '#b78a66', '#ff9230', '#30b158'] as const;
export function bankColor(name: string): string {
  const key = bankKey(name);
  if (key !== 'other') return bankStyle(key).dot;
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR[h % AVATAR.length] ?? '#8e8e93';
}

export function initial(name: string): string {
  return (name.trim()[0] ?? '?').toUpperCase();
}

// Últimos 4 dígitos do número do cartão ou da conta.
export function last4(number: string): string {
  const digits = number.replace(/\D/g, '');
  return digits.slice(-4) || number;
}

// Estilo pelo nome da instituição ("Nubank", "C6 Bank"...).
export function styleForInstitution(name: string): BankStyle {
  return bankStyle(bankKey(name), name);
}
