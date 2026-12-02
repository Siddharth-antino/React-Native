import { drizzle, type ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

import * as schema from './schema';

const DB_NAME = 'pantry_tracker.db';

let cachedDb: ExpoSQLiteDatabase<typeof schema> | null = null;

export function getDb(): ExpoSQLiteDatabase<typeof schema> {
  if (cachedDb) {
    return cachedDb;
  }

  const sqliteDb = openDatabaseSync(DB_NAME);

  sqliteDb.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS pantry_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      expiry_date TEXT NOT NULL,
      image_uri TEXT,
      notification_id TEXT,
      created_at TEXT NOT NULL
    );
  `);

  cachedDb = drizzle(sqliteDb, { schema });
  return cachedDb;
}
