import { Paths } from 'expo-file-system';
import * as SQLite from 'expo-sqlite';

const DB_DIRECTORY = Paths.document.uri; 
const DB_NAME = 'app.db';
export const db = SQLite.openDatabaseSync(DB_NAME); 

export const exec = async (sql: string): Promise<void> => {
    try {
        db.execSync(sql);
    } catch (e) {
        console.error('exec error:', e);
        throw e;
    }
};

export const run = async (
    sql: string,
    params: SQLite.SQLiteBindValue[] = []
): Promise<SQLite.SQLiteRunResult> => {
    try {
        return db.runSync(sql, params);
    } catch (e) {
        console.error('run error:', e);
        throw e;
    }
};

export const getFirst = async <T = any>(
    sql: string,
    params: SQLite.SQLiteBindValue[] = []
): Promise<T | null> => {
    try {
        return db.getFirstSync<T>(sql, params);
    } catch (e) {
        console.error('getFirst error:', e);
        return null;
    }
};

export const getAll = async <T = any>(
    sql: string,
    params: SQLite.SQLiteBindValue[] = []
): Promise<T[]> => {
    try {
        return db.getAllSync<T>(sql, params);
    } catch (e) {
        console.error('getAll error:', e);
        return [];
    }
};

export async function initDb(): Promise<void> {
    await exec(`
    CREATE TABLE IF NOT EXISTS hikes (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      date TEXT NOT NULL,
      parking INTEGER NOT NULL,
      length REAL NOT NULL,
      difficulty TEXT NOT NULL,
      description TEXT,
      weather TEXT,
      elevation INTEGER,
      trailType TEXT,
      groupSize INTEGER,
      createdAt INTEGER NOT NULL,
      UNIQUE(userId, name, date)
    );
  `);

    await exec(`
    CREATE TABLE IF NOT EXISTS observations (
      id TEXT PRIMARY KEY,
      hikeId TEXT NOT NULL,
      observation TEXT NOT NULL,
      time TEXT,
      comments TEXT,
      createdAt INTEGER NOT NULL,
      FOREIGN KEY (hikeId) REFERENCES hikes(id) ON DELETE CASCADE
    );
  `);

    await exec('CREATE INDEX IF NOT EXISTS idx_hikes_userId ON hikes(userId);');
    await exec('CREATE INDEX IF NOT EXISTS idx_hikes_date   ON hikes(date);');
}

export default db;