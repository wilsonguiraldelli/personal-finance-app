import assert from 'node:assert/strict';
import { test } from 'node:test';

import { oldestSync, syncLabel } from './sync.ts';

const conn = (updatedAt: string | null) => ({
  id: 'x',
  name: 'x',
  imageUrl: null,
  status: 'UPDATED',
  updatedAt,
});

test('oldestSync pega a sincronização mais antiga entre os bancos', () => {
  assert.equal(
    oldestSync([conn('2026-12-16T10:00:00Z'), conn('2026-12-15T22:00:00Z'), conn(null)]),
    '2026-12-15T22:00:00Z',
  );
  assert.equal(oldestSync([conn(null)]), null);
  assert.equal(oldestSync([]), null);
});

test('syncLabel diz há quanto tempo os bancos sincronizaram', () => {
  const now = new Date('2026-12-16T19:00:00Z');
  assert.equal(syncLabel('2026-12-15T22:00:00Z', now), 'Bancos sincronizados há 21 h');
  assert.equal(syncLabel(null, now), 'Sincronização dos bancos desconhecida');
});

test('syncStatusLabel: atualizando, atualizado há X e erro', async () => {
  const { syncStatusLabel } = await import('./sync.ts');
  const now = new Date('2026-12-17T12:00:00Z');
  assert.equal(syncStatusLabel('syncing', '2026-12-17T11:00:00Z', now), 'Atualizando…');
  assert.equal(syncStatusLabel('idle', '2026-12-17T11:57:00Z', now), 'Atualizado há 3 min');
  assert.equal(syncStatusLabel('idle', null, now), 'Ainda não atualizado');
  assert.equal(syncStatusLabel('error', '2026-12-17T11:00:00Z', now), 'Não foi possível atualizar');
});
