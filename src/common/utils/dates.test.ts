import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  addMonths,
  dayHeader,
  daysLeftInMonth,
  fullDate,
  isoMonth,
  monthLabel,
  monthName,
  shortDate,
  timeAgo,
} from './dates.ts';

test('monthLabel e monthName', () => {
  assert.equal(monthLabel('2027-01'), 'Janeiro 27');
  assert.equal(monthLabel('2026-12'), 'Dezembro 26');
  assert.equal(monthName('2026-12'), 'dezembro');
});

test('addMonths atravessa o ano', () => {
  assert.equal(addMonths('2026-12', 1), '2027-01');
  assert.equal(addMonths('2027-01', -1), '2026-12');
  assert.equal(addMonths('2026-05', -12), '2025-05');
});

test('daysLeftInMonth inclui hoje', () => {
  assert.equal(daysLeftInMonth(new Date(2026, 11, 16)), 16);
  assert.equal(daysLeftInMonth(new Date(2026, 11, 31)), 1);
  assert.equal(daysLeftInMonth(new Date(2027, 1, 1)), 28);
});

test('datas curtas', () => {
  assert.equal(shortDate('2027-01-08'), '08/01');
  assert.equal(shortDate('2027-01-08T10:00:00Z'), '08/01');
  assert.equal(fullDate('2027-01-08'), '08/01/2027');
  assert.equal(isoMonth(new Date(2026, 0, 5)), '2026-01');
});

test('dayHeader usa Hoje, Ontem ou o dia da semana', () => {
  const today = new Date(2026, 11, 16, 15, 0);
  assert.equal(dayHeader('2026-12-16', today), 'Hoje');
  assert.equal(dayHeader('2026-12-15', today), 'Ontem');
  assert.equal(dayHeader('2026-11-28', today), 'Sábado, 28 de novembro');
});

test('timeAgo', () => {
  const now = new Date('2026-12-16T15:00:00Z');
  assert.equal(timeAgo('2026-12-16T14:55:00Z', now), 'há 5 min');
  assert.equal(timeAgo('2026-12-16T12:00:00Z', now), 'há 3 h');
  assert.equal(timeAgo('2026-12-14T15:00:00Z', now), 'há 2 dias');
  assert.equal(timeAgo(null, now), 'sem atualização');
});

test('monthRange: [dia 1, dia 1 do mês seguinte)', async () => {
  const { monthRange } = await import('./dates.ts');
  assert.deepEqual(monthRange('2026-12'), { from: '2026-12-01', to: '2027-01-01' });
  assert.deepEqual(monthRange('2026-02'), { from: '2026-02-01', to: '2026-03-01' });
});
