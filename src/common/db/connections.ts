// Conexões (items da Pluggy), na ordem em que vieram da sync. Arquivo puro.
import type { Db } from './types.ts';

export type ConnectionRow = {
  id: string;
  name: string;
  imageUrl: string | null;
  status: string | null;
  updatedAt: string | null;
};

export function listConnections(db: Db): Promise<ConnectionRow[]> {
  return db.getAllAsync<ConnectionRow>(
    `SELECT id, name, image_url AS imageUrl, status, updated_at AS updatedAt
     FROM connections ORDER BY position`,
  );
}

// Substitui todas as conexões pelas da sync.
export async function replaceConnections(db: Db, rows: readonly ConnectionRow[]): Promise<void> {
  await db.runAsync('DELETE FROM connections');
  for (const [i, c] of rows.entries()) {
    await db.runAsync(
      'INSERT INTO connections (id, position, name, image_url, status, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      c.id,
      i,
      c.name,
      c.imageUrl,
      c.status,
      c.updatedAt,
    );
  }
}
