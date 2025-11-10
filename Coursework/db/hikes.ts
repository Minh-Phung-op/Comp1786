import type { Hike } from '../types/type';
import { getAll, run } from './sqlite';

type HikeRow = Omit<Hike, 'parking'> & { parking: number };

const mapRowToHike = (row: HikeRow): Hike => ({
  ...row,
  parking: !!row.parking,
});

export async function createHike(hike: Omit<Hike, 'id' | 'createdAt'>) {
  const id = String(Date.now());
  const createdAt = Date.now();
  const sql = `INSERT INTO hikes (id,userId,name,location,date,parking,length,difficulty,description,weather,elevation,trailType,groupSize,createdAt)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;
  const params = [
    id,
    String(hike.userId),
    String(hike.name),
    String(hike.location),
    String(hike.date),
    hike.parking ? 1 : 0,
    Number(hike.length),
    String(hike.difficulty),
    (hike.description ?? null),
    (hike.weather ?? null),
    (hike.elevation ?? null),
    (hike.trailType ?? null),
    (hike.groupSize ?? null),
    createdAt,
  ];
  await run(sql, params);
  return id;
}

export async function getAllHikes(): Promise<Hike[]> {
  const rows = await getAll<HikeRow>(`SELECT * FROM hikes ORDER BY createdAt DESC`, []);
  return rows.map(mapRowToHike);
}

export async function getHikesByUser(userId: string): Promise<Hike[]> {
  const rows = await getAll<HikeRow>(`SELECT * FROM hikes WHERE userId = ? ORDER BY createdAt DESC`, [userId]);
  return rows.map(mapRowToHike);
}

export async function updateHike(id: string, patch: Partial<Hike>) {
  const keys = Object.keys(patch);
  if (keys.length === 0) return;
  const setClause = keys.map(k => `${k} = ?`).join(', ');
  const params = keys.map(k => {
    if (k === 'parking') return (patch as any)[k] ? 1 : 0;
    return (patch as any)[k];
  });
  params.push(id);
  const sql = `UPDATE hikes SET ${setClause} WHERE id = ?`;
  await run(sql, params);
}

export async function deleteHike(id: string) {
  await run(`DELETE FROM observations WHERE hikeId = ?`, [id]);
  await run(`DELETE FROM hikes WHERE id = ?`, [id]);
}

export async function deleteHikeByUser(userId: string): Promise<void> {
  await run('DELETE FROM hikes WHERE userId = ?', [userId]);
}

export async function getHikeById(id: string): Promise<Hike | null> {
  const rows = await getAll<HikeRow>(`SELECT * FROM hikes WHERE id = ?`, [id]);
  const row = rows[0];
  return row ? mapRowToHike(row) : null;
}