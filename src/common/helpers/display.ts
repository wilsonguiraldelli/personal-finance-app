// Nome de exibição e cor que você define para cada cartão e conta (salvos no SQLite). Arquivo puro.
import type { BankStyle } from '@/common/theme/banks';
import type { AccountsOverview, BankAccount, Card } from '@/common/types/api';

import { bankColor, styleForInstitution } from '../theme/banks.ts';
import { round2 } from './math.ts';

export type DisplayKind = 'card' | 'account';

export type DisplayPref = {
  id: string;
  kind: DisplayKind;
  name: string | null;
  color: string | null;
  // true = não entra no Resumo (continua nas abas Cartões e Contas).
  hidden: boolean;
};

export type Look = {
  // Nome curto (Resumo, minicartões, listas).
  title: string;
  // Nome completo (topo do detalhe): o seu nome, ou "Banco · nome do cartão".
  fullTitle: string;
  style: BankStyle;
  // Cor sólida: avatar, bolinhas e barras.
  color: string;
  custom: boolean;
  // Entra no Resumo (home).
  onHome: boolean;
};

// Cores para escolher no formulário.
export const PALETTE: readonly { hex: string; label: string }[] = [
  { hex: '#820AD1', label: 'Roxo' },
  { hex: '#4B3FD8', label: 'Índigo' },
  { hex: '#0A4FD1', label: 'Azul' },
  { hex: '#00A8B5', label: 'Verde-água' },
  { hex: '#0F9D58', label: 'Verde' },
  { hex: '#B8860B', label: 'Dourado' },
  { hex: '#FF7A00', label: 'Laranja' },
  { hex: '#CC092F', label: 'Vermelho' },
  { hex: '#E0457B', label: 'Rosa' },
  { hex: '#8B5A3C', label: 'Marrom' },
  { hex: '#4A4A50', label: 'Grafite' },
  { hex: '#111111', label: 'Preto' },
];

// Mistura a cor com branco (amount > 0) ou preto (amount < 0).
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const target = amount > 0 ? 255 : 0;
  const a = Math.abs(amount);
  const ch = (v: number) =>
    Math.round(v + (target - v) * a)
      .toString(16)
      .padStart(2, '0');
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
}

// Apara o nome; sem nome, cor nem ocultar, não há personalização (null).
export function cleanPref(p: DisplayPref): DisplayPref | null {
  const name = p.name?.trim() || null;
  if (!name && !p.color && !p.hidden) return null;
  return { ...p, name };
}

// Só o que aparece no Resumo.
export function visibleOnHome<T>(items: readonly T[], look: (x: T) => Look): T[] {
  return items.filter((x) => look(x).onHome);
}

export function cardLook(card: Card, pref?: DisplayPref): Look {
  const bank = card.institution.name;
  let style = styleForInstitution(bank);
  if (pref?.color) {
    style = {
      ...style,
      gradient: [shade(pref.color, 0.18), pref.color, shade(pref.color, -0.35)],
      dot: pref.color,
    };
  }
  if (pref?.name) {
    style = {
      ...style,
      wordmark: pref.name,
      wmSize: 18,
      wmWeight: '700',
      wmLetterSpacing: 0,
      wmUppercase: false,
      wmColor: '#ffffff',
    };
  }
  const title = pref?.name || bank || card.name;
  return {
    title,
    fullTitle: pref?.name || (bank ? `${bank} · ${card.name}` : card.name),
    style,
    color: style.dot,
    custom: !!(pref?.name || pref?.color),
    onHome: !pref?.hidden,
  };
}

export function accountLook(account: BankAccount, pref?: DisplayPref): Look {
  const bank = account.institution.name || account.name;
  const style = styleForInstitution(bank);
  const title = pref?.name || bank;
  return {
    title,
    fullTitle: title,
    style,
    color: pref?.color ?? account.institution.color ?? bankColor(bank),
    custom: !!(pref?.name || pref?.color),
    onHome: !pref?.hidden,
  };
}

// Contas do Resumo: sem as ocultas, e o saldo total refeito só com as que ficaram.
export function homeAccounts(o: AccountsOverview, look: (a: BankAccount) => Look): AccountsOverview {
  const accounts = visibleOnHome(o.accounts, look);
  if (accounts.length === o.accounts.length) return o;
  return { ...o, accounts, total: round2(accounts.reduce((s, a) => s + a.balance, 0)) };
}
