import assert from 'node:assert/strict';
import { test } from 'node:test';

import { LOCK_GRACE_MS, lockEnabled, shouldLockOnReturn } from './lock.ts';

test('lockEnabled: ligado por padrão', () => {
  assert.equal(lockEnabled(null), true);
  assert.equal(lockEnabled('1'), true);
  assert.equal(lockEnabled('0'), false);
});

test('shouldLockOnReturn respeita a folga de 1 minuto', () => {
  assert.equal(shouldLockOnReturn(null, 1000), false);
  assert.equal(shouldLockOnReturn(0, LOCK_GRACE_MS), false);
  assert.equal(shouldLockOnReturn(0, LOCK_GRACE_MS + 1), true);
});
