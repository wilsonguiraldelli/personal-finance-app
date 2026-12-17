import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { BankAccount, Card } from '@/common/types/api';

import { accountLook, cardLook, cleanPref, homeAccounts, PALETTE, shade, visibleOnHome } from './display.ts';

const nubank: Card = {
  id: 'c1',
  name: 'Ultravioleta',
  number: '1234',
  brand: 'MASTERCARD',
  institution: { name: 'Nubank', imageUrl: null, color: null },
  creditLimit: null,
  availableLimit: null,
  filterApplies: false,
  bills: [],
};

const conta: BankAccount = {
  id: 'a1',
  name: 'Conta Corrente',
  number: '0001',
  subtype: 'CHECKING_ACCOUNT',
  balance: 10,
  institution: { name: 'Bradesco', imageUrl: null, color: null },
};

test('shade clareia e escurece uma cor hex', () => {
  assert.equal(shade('#808080', 0.5), '#c0c0c0');
  assert.equal(shade('#808080', -0.5), '#404040');
  assert.equal(shade('#000000', 0), '#000000');
});

test('cardLook sem personalização usa o banco', () => {
  const l = cardLook(nubank);
  assert.equal(l.title, 'Nubank');
  assert.equal(l.fullTitle, 'Nubank · Ultravioleta');
  assert.equal(l.style.wordmark, 'nubank');
  assert.equal(l.color, l.style.dot);
  assert.equal(l.custom, false);
});

test('cardLook com nome e cor personalizados', () => {
  const l = cardLook(nubank, {
    id: 'c1',
    kind: 'card',
    name: 'Nu do Wilson',
    color: '#0F9D58',
    hidden: false,
  });
  assert.equal(l.title, 'Nu do Wilson');
  assert.equal(l.fullTitle, 'Nu do Wilson');
  assert.equal(l.style.wordmark, 'Nu do Wilson');
  assert.equal(l.style.dot, '#0F9D58');
  assert.equal(l.style.gradient[1], '#0F9D58');
  assert.equal(l.color, '#0F9D58');
  assert.equal(l.custom, true);
});

test('cardLook só com cor mantém o nome e a marca do banco', () => {
  const l = cardLook(nubank, { id: 'c1', kind: 'card', name: null, color: '#111111', hidden: false });
  assert.equal(l.title, 'Nubank');
  assert.equal(l.style.wordmark, 'nubank');
  assert.equal(l.color, '#111111');
});

test('accountLook usa o nome e a cor definidos, ou os do banco', () => {
  assert.equal(accountLook(conta).title, 'Bradesco');
  const l = accountLook(conta, {
    id: 'a1',
    kind: 'account',
    name: 'Salário',
    color: '#0A4FD1',
    hidden: false,
  });
  assert.equal(l.title, 'Salário');
  assert.equal(l.color, '#0A4FD1');
});

test('cleanPref apara o nome e devolve null quando não sobra nada', () => {
  assert.deepEqual(cleanPref({ id: 'x', kind: 'card', name: '  Meu  ', color: null, hidden: false }), {
    id: 'x',
    kind: 'card',
    name: 'Meu',
    color: null,
    hidden: false,
  });
  assert.equal(cleanPref({ id: 'x', kind: 'card', name: '   ', color: null, hidden: false }), null);
  // Só oculto do Resumo também é uma personalização.
  assert.equal(cleanPref({ id: 'x', kind: 'card', name: null, color: null, hidden: true })?.hidden, true);
});

test('a paleta tem 12 cores hex', () => {
  assert.equal(PALETTE.length, 12);
  for (const p of PALETTE) assert.ok(/^#[0-9A-F]{6}$/.test(p.hex), p.hex);
});

test('onHome: aparece no Resumo, a não ser que esteja oculto', () => {
  assert.equal(cardLook(nubank).onHome, true);
  assert.equal(
    cardLook(nubank, { id: 'c1', kind: 'card', name: null, color: null, hidden: true }).onHome,
    false,
  );
  assert.equal(
    accountLook(conta, { id: 'a1', kind: 'account', name: null, color: null, hidden: true }).onHome,
    false,
  );
});

test('visibleOnHome filtra pelo onHome', () => {
  const hiddenCard = { ...nubank, id: 'c2' };
  const look = (c: Card) =>
    cardLook(
      c,
      c.id === 'c2' ? { id: 'c2', kind: 'card', name: null, color: null, hidden: true } : undefined,
    );
  assert.deepEqual(
    visibleOnHome([nubank, hiddenCard], look).map((c) => c.id),
    ['c1'],
  );
});

test('homeAccounts tira as contas ocultas e refaz o saldo', () => {
  const outra = { ...conta, id: 'a2', balance: 5.5 };
  const o = { total: 15.5, accounts: [conta, outra], connections: [] };
  const look = (a: BankAccount) =>
    accountLook(
      a,
      a.id === 'a2' ? { id: 'a2', kind: 'account', name: null, color: null, hidden: true } : undefined,
    );
  const h = homeAccounts(o, look);
  assert.deepEqual(
    h.accounts.map((a) => a.id),
    ['a1'],
  );
  assert.equal(h.total, 10);
  assert.equal(
    homeAccounts(o, (a) => accountLook(a)),
    o,
  );
});
