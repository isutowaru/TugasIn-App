import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'tugasin.db';
const SCHEMA_VERSION = 1;
const FIRESTORE_MIGRATION_MARKER = 'firestore_user_tasks_v1';
const REQUIRED_TASK_COLUMNS = ['id', 'title', 'description', 'category', 'deadline', 'priority', 'status'];
const REQUIRED_METADATA_COLUMNS = ['key', 'value'];

let databasePromise = null;
let legacyTaskCleanupPromise = null;

export class TaskStorageError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'TaskStorageError';
    this.cause = cause;
  }
}

function createStorageError(operation, error) {
  const detail = error instanceof Error ? error.message : String(error);
  return new TaskStorageError(`${operation}: ${detail}`, error);
}

async function ensureTableStructure(db, tableName, requiredColumns) {
  const columns = await db.getAllAsync(`PRAGMA table_info(${tableName})`);
  const availableColumns = new Set(columns.map((column) => column.name));
  const missingColumns = requiredColumns.filter((column) => !availableColumns.has(column));

  if (missingColumns.length > 0) {
    throw new TaskStorageError(
      `Task database schema mismatch: ${tableName} is missing columns: ${missingColumns.join(', ')}. No destructive recovery was performed.`
    );
  }
}

async function openAndInitializeDatabase() {
  let db;

  try {
    db = await SQLite.openDatabaseAsync(DATABASE_NAME);

    const versionRow = await db.getFirstAsync('PRAGMA user_version');
    const currentVersion = Number(versionRow?.user_version ?? 0);

    if (!Number.isInteger(currentVersion) || currentVersion < 0) {
      throw new TaskStorageError(
        `Invalid task database schema version: ${versionRow?.user_version ?? 'unknown'}`
      );
    }

    if (currentVersion > SCHEMA_VERSION) {
      throw new TaskStorageError(
        `Unsupported task database schema version ${currentVersion}.`
      );
    }

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        deadline TEXT NOT NULL,
        priority TEXT NOT NULL,
        status TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS metadata (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
    `);

    await ensureTableStructure(db, 'tasks', REQUIRED_TASK_COLUMNS);
    await ensureTableStructure(db, 'metadata', REQUIRED_METADATA_COLUMNS);

    if (currentVersion < SCHEMA_VERSION) {
      await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
    }

    return db;
  } catch (error) {
    if (error instanceof TaskStorageError) throw error;
    throw createStorageError('Failed to initialize task storage', error);
  }
}

async function getDatabase() {
  if (!databasePromise) {
    databasePromise = openAndInitializeDatabase();
  }

  try {
    return await databasePromise;
  } catch (error) {
    databasePromise = null;
    throw error;
  }
}

async function clearLegacyTaskDataOnce() {
  try {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      const marker = await db.getFirstAsync(
        'SELECT value FROM metadata WHERE key = ?',
        [FIRESTORE_MIGRATION_MARKER]
      );
      if (marker) return;

      await db.runAsync('DELETE FROM tasks');
      await db.runAsync(
        'INSERT OR IGNORE INTO metadata (key, value) VALUES (?, ?)',
        [FIRESTORE_MIGRATION_MARKER, '1']
      );
    });
  } catch (error) {
    if (error instanceof TaskStorageError) throw error;
    throw createStorageError('Failed to clear legacy local tasks', error);
  }
}

export function clearLegacyTasksOnce() {
  if (!legacyTaskCleanupPromise) {
    legacyTaskCleanupPromise = clearLegacyTaskDataOnce().catch((error) => {
      legacyTaskCleanupPromise = null;
      throw error;
    });
  }

  return legacyTaskCleanupPromise;
}
