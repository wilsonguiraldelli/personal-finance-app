import assert from 'node:assert/strict';
import { test } from 'node:test';

import { clamp01, round2, share, sum } from './math.ts';

test('sum e round2', () => {
  assert.equal(sum([]), 0);
  assert.equal(sum([0.1, 0.2]), 0.3);
  assert.equal(round2(1.005), 1.01);
});

test('share', () => {
  assert.equal(share(5, 0), 0);
  assert.equal(share(1, 4), 0.25);
});

test('clamp01', () => {
  assert.equal(clamp01(-1), 0);
  assert.equal(clamp01(2), 1);
});

test('usageTone: verde até 75%, laranja até 95%, vermelho acima', async () => {
  const { usageTone } = await import('./math.ts');
  assert.equal(usageTone(0), 'green');
  assert.equal(usageTone(0.75), 'green');
  assert.equal(usageTone(0.76), 'orange');
  assert.equal(usageTone(0.95), 'orange');
  assert.equal(usageTone(0.951), 'red');
  assert.equal(usageTone(1.3), 'red');
});
