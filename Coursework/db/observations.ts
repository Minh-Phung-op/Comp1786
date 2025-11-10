import type { Observation } from '../types/type';
import { getAll, run } from './sqlite';

type ObsRow = Required<Pick<Observation, 'id' | 'hikeId' | 'observation'>> &
  Pick<Observation, 'time' | 'comments' | 'createdAt'>;

export async function createObservation(obs: Omit<Observation, 'id' | 'createdAt'> & { id?: string }) {
  const id = obs.id ?? String(Date.now());
  const createdAt = Date.now();
  await run(`INSERT INTO observations (id,hikeId,observation,time,comments,createdAt) VALUES (?,?,?,?,?,?)`,
    [id, obs.hikeId, obs.observation, obs.time ?? null, obs.comments ?? null, createdAt]);
  return id;
}

export async function getObservationsByHikeId(hikeId: string): Promise<Observation[]> {
  return getAll<Observation>(`SELECT * FROM observations WHERE hikeId = ? ORDER BY createdAt DESC`, [hikeId]);
}

export async function getObservationsByHike(hikeId: string): Promise<Observation[]> {
  return getObservationsByHikeId(hikeId);
}

export async function updateObservation(id: string, patch: Partial<Observation>) {
  const keys = Object.keys(patch);
  if (!keys.length) return;
  const setClause = keys.map(k => `${k} = ?`).join(', ');
  const params = keys.map(k => (patch as any)[k]);
  params.push(id);
  await run(`UPDATE observations SET ${setClause} WHERE id = ?`, params);
}

export async function deleteObservation(id: string) {
  await run(`DELETE FROM observations WHERE id = ?`, [id]);
}
