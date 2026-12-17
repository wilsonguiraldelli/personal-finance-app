import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CATEGORY_COLORS, categoryTone as categoryLook, donutColors } from './categoryTones.ts';

const vivid = new Set<string>(Object.values(CATEGORY_COLORS));

test('categorias da Pluggy ganham cores vivas, sem cinza', () => {
  for (const name of [
    'Supermercado',
    'Delivery de alimentos',
    'Farmácia',
    'Serviços digitais',
    'Vestuário',
    'Manutenção de veículos',
    'Postos de gasolina',
    'Telecomunicação',
    'Transferências',
    'Sem categoria',
    'Algo novo',
  ]) {
    assert.ok(vivid.has(categoryLook(name).color), name);
  }
  assert.equal(categoryLook('Supermercado').color, CATEGORY_COLORS.green);
  assert.equal(categoryLook('Postos de gasolina').color, CATEGORY_COLORS.amber);
});

test('categoria desconhecida tem sempre a mesma cor', () => {
  assert.equal(categoryLook('Algo novo').color, categoryLook('Algo novo').color);
});

test('donutColors não repete cor', () => {
  const colors = donutColors(['Supermercado', 'Mercado', 'Hortifruti', 'Farmácia']);
  assert.equal(new Set(colors).size, 4);
  assert.equal(colors[0], CATEGORY_COLORS.green);
});
