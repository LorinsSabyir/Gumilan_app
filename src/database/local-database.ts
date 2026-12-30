import * as SQLite from 'expo-sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';

let databasePromise: Promise<SQLiteDatabase> | null = null;

async function migrateLocalDatabase(database: SQLiteDatabase): Promise<void> {
  const version = await database.getFirstAsync<{ user_version: number }>('PRAGMA user_version;');

  if (version === null || version.user_version > 1) {
    throw new Error('Unsupported local database version.');
  }

  if (version.user_version === 1) {
    return;
  }

  await database.withExclusiveTransactionAsync(async (transaction) => {
    await transaction.execAsync(`
      CREATE TABLE IF NOT EXISTS user_details (
        id INTEGER UNIQUE,
        created_at TEXT NOT NULL,
        updated_at TEXT,
        username TEXT UNIQUE,
        name_first TEXT,
        name_last TEXT,
        gender TEXT,
        birthday TEXT,
        is_active INTEGER NOT NULL DEFAULT 0 CHECK (is_active IN (0, 1)),
        is_delete INTEGER NOT NULL DEFAULT 0 CHECK (is_delete IN (0, 1)),
        firebase_uid TEXT PRIMARY KEY NOT NULL
      );

      CREATE TABLE IF NOT EXISTS school (
        id TEXT PRIMARY KEY NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT,
        firebase_uid TEXT NOT NULL UNIQUE,
        school_id TEXT NOT NULL UNIQUE,
        school_name TEXT,
        school_address TEXT,
        total_enrolled INTEGER,
        total_teachers INTEGER,
        classroom_count INTEGER,
        UNIQUE (id, firebase_uid),
        FOREIGN KEY (firebase_uid) REFERENCES user_details(firebase_uid)
          ON UPDATE RESTRICT ON DELETE RESTRICT
      );

      CREATE TABLE IF NOT EXISTS accomplishment (
        id TEXT PRIMARY KEY NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT,
        school_id TEXT,
        firebase_uid TEXT,
        activity_date TEXT,
        activity_time TEXT,
        activity_type TEXT,
        notes TEXT,
        deleted_at TEXT,
        is_deleted INTEGER CHECK (is_deleted IN (0, 1)),
        FOREIGN KEY (school_id, firebase_uid) REFERENCES school(id, firebase_uid)
          ON UPDATE RESTRICT ON DELETE RESTRICT
      );

      CREATE INDEX IF NOT EXISTS accomplishment_school_date_idx
        ON accomplishment(school_id, activity_date);

      PRAGMA user_version = 1;
    `);
  });
}

async function openLocalDatabase(): Promise<SQLiteDatabase> {
  const database = await SQLite.openDatabaseAsync('gumilan.db');
  await database.execAsync('PRAGMA foreign_keys = ON;');
  await migrateLocalDatabase(database);
  return database;
}

export function getLocalDatabase(): Promise<SQLiteDatabase> {
  if (databasePromise === null) {
    databasePromise = openLocalDatabase().catch((error) => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}
