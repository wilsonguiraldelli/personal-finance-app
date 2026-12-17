import type { DisplayKind, DisplayPref } from '@/common/helpers/display';

import { getDatabase } from './db';

type Row = { id: string; kind: string; name: string | null; color: string | null; hidden: number };

function kindOf(v: string): DisplayKind {
  return v === 'account' ? 'account' : 'card';
}

export async function listDisplayPrefs(): Promise<DisplayPref[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Row>('SELECT id, kind, name, color, hidden FROM display_prefs');
  return rows.map((r) => ({
    id: r.id,
    kind: kindOf(r.kind),
    name: r.name,
    color: r.color,
    hidden: r.hidden === 1,
  }));
}

export async function saveDisplayPref(p: DisplayPref): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO display_prefs (id, kind, name, color, hidden) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       kind = excluded.kind, name = excluded.name, color = excluded.color, hidden = excluded.hidden`,
    p.id,
    p.kind,
    p.name,
    p.color,
    p.hidden ? 1 : 0,
  );
}

export async function deleteDisplayPref(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM display_prefs WHERE id = ?', id);
}
