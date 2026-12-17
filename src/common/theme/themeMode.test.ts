import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseThemeMode, resolveScheme } from './themeMode.ts';

test('parseThemeMode', () => {
  assert.equal(parseThemeMode('light'), 'light');
  assert.equal(parseThemeMode('dark'), 'dark');
  assert.equal(parseThemeMode('auto'), 'auto');
  assert.equal(parseThemeMode(null), 'auto');
  assert.equal(parseThemeMode('azul'), 'auto');
});

test('resolveScheme', () => {
  assert.equal(resolveScheme('auto', 'light'), 'light');
  assert.equal(resolveScheme('auto', 'dark'), 'dark');
  assert.equal(resolveScheme('auto', null), 'dark');
  assert.equal(resolveScheme('light', 'dark'), 'light');
  assert.equal(resolveScheme('dark', 'light'), 'dark');
});
