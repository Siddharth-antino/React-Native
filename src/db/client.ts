import { drizzle, type ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { deleteDatabaseSync, openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import { getOrCreateDatabaseKey } from '@/services/tokenStorage';

import * as schema from './schema';

const DB_NAME = 'pantry_tracker_encrypted.db';

let cachedDb: ExpoSQLiteDatabase<typeof schema> | null = null;
let activeDbKey: string | null = null;

function ensurePantryColumns(sqliteDb: SQLiteDatabase): void {
  const columns = sqliteDb.getAllSync<{ name: string }>('PRAGMA table_info(pantry_items);');
  const existingNames = new Set(columns.map((col) => col.name));

  if (!existingNames.has('product_id')) {
    sqliteDb.execSync('ALTER TABLE pantry_items ADD COLUMN product_id INTEGER;');
  }
  if (!existingNames.has('max_stock')) {
    sqliteDb.execSync('ALTER TABLE pantry_items ADD COLUMN max_stock INTEGER;');
  }
}

function setupDatabaseSchema(sqliteDb: SQLiteDatabase, dbKey: string | null): void {
  if (dbKey) {
    const escapedKey = dbKey.replace(/'/g, "''");
    sqliteDb.execSync(`PRAGMA key = '${escapedKey}';`);
  }

  sqliteDb.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS pantry_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      expiry_date TEXT NOT NULL,
      image_uri TEXT,
      notification_id TEXT,
      product_id INTEGER,
      max_stock INTEGER,
      created_at TEXT NOT NULL
    );
  `);

  ensurePantryColumns(sqliteDb);
}

export async function initializeDatabase(): Promise<void> {
  if (!activeDbKey) {
    activeDbKey = await getOrCreateDatabaseKey();
  }
  getDb();
}

export function getDb(): ExpoSQLiteDatabase<typeof schema> {
  if (cachedDb) {
    return cachedDb;
  }

  let sqliteDb = openDatabaseSync(DB_NAME, { useNewConnection: true });

  try {
    setupDatabaseSchema(sqliteDb, activeDbKey);
  } catch (error) {
    try {
      sqliteDb.closeSync();
    } catch {}

    const message = error instanceof Error ? error.message : String(error);
    if (!message.includes('file is not a database')) {
      throw error;
    }

    deleteDatabaseSync(DB_NAME);
    sqliteDb = openDatabaseSync(DB_NAME, { useNewConnection: true });
    setupDatabaseSchema(sqliteDb, activeDbKey);
  }

  cachedDb = drizzle(sqliteDb, { schema });
  return cachedDb;
}
