import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('dropsave.db');

export async function initDB() {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS wishlist (
      id TEXT PRIMARY KEY,
      product_id TEXT,
      target_price REAL,
      synced INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS price_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id TEXT,
      price REAL,
      recorded_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);
}

export default db;
