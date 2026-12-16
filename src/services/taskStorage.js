import * as SQLite from 'expo-sqlite';
import { initialTasks } from '../constants/dummyData';
import { categories, priorities, statuses } from '../constants/theme';

const DATABASE_NAME = 'tugasin.db';
const SCHEMA_VERSION = 1;
const INITIALIZATION_MARKER = 'initial_tasks_seeded';
const TASK_FIELDS = new Set(['title', 'description', 'category', 'deadline', 'priority', 'status']);
const REQUIRED_TASK_COLUMNS = ['id', 'title', 'description', 'category', 'deadline', 'priority', 'status'];
const REQUIRED_METADATA_COLUMNS = ['key', 'value'];
const ALLOWED_CATEGORIES = new Set(categories);
const ALLOWED_PRIORITIES = new Set(priorities);
const ALLOWED_STATUSES = new Set(statuses);

let databasePromise = null;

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

function createTaskId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isValidDeadline(deadline) {
  if (typeof deadline !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    return false;
  }

  const [year, month, day] = deadline.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

function normalizeTask(task, { generateId = true } = {}) {
  if (!task || typeof task !== 'object') {
    throw new TaskStorageError('Task payload must be an object.');
  }

  let id;
  if (generateId && (task.id === undefined || task.id === null || task.id === '')) {
    id = createTaskId();
  } else if (typeof task.id === 'string' && task.id.trim() !== '') {
    id = task.id;
  } else if (generateId) {
    id = String(task.id);
  } else {
    throw new TaskStorageError('Task id must be a non-empty string.');
  }
  const description = task.description ?? '';

  if (typeof description !== 'string') {
    throw new TaskStorageError('Task description must be a string.');
  }

  const normalized = {
    id,
    title: task.title,
    description,
    category: task.category,
    deadline: task.deadline,
    priority: task.priority,
    status: task.status,
  };

  for (const field of ['title', 'category', 'deadline', 'priority', 'status']) {
    if (typeof normalized[field] !== 'string' || normalized[field].trim() === '') {
      throw new TaskStorageError(`Task ${field} must be a non-empty string.`);
    }
  }

  if (!isValidDeadline(normalized.deadline)) {
    throw new TaskStorageError('Task deadline must be a valid YYYY-MM-DD date.');
  }
  if (!ALLOWED_CATEGORIES.has(normalized.category)) {
    throw new TaskStorageError(`Task category is not supported: ${normalized.category}`);
  }
  if (!ALLOWED_PRIORITIES.has(normalized.priority)) {
    throw new TaskStorageError(`Task priority is not supported: ${normalized.priority}`);
  }
  if (!ALLOWED_STATUSES.has(normalized.status)) {
    throw new TaskStorageError(`Task status is not supported: ${normalized.status}`);
  }

  return normalized;
}

function validateStoredTask(task) {
  try {
    return normalizeTask(task, { generateId: false });
  } catch (error) {
    if (error instanceof TaskStorageError) {
      const taskId = task?.id ? ` (${task.id})` : '';
      console.warn(`[taskStorage] Skipping invalid stored task${taskId}: ${error.message}`);
      return null;
    }
    throw error;
  }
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

async function seedInitialTasksIfNeeded(db) {
  const marker = await db.getFirstAsync(
    'SELECT value FROM metadata WHERE key = ?',
    [INITIALIZATION_MARKER]
  );

  if (marker) return;

  const countRow = await db.getFirstAsync('SELECT COUNT(*) AS count FROM tasks');
  const taskCount = Number(countRow?.count ?? 0);

  if (taskCount === 0) {
    await db.withTransactionAsync(async () => {
      for (const task of [...initialTasks].reverse()) {
        const normalized = normalizeTask(task);
        await db.runAsync(
          `INSERT OR IGNORE INTO tasks
           (id, title, description, category, deadline, priority, status)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            normalized.id,
            normalized.title,
            normalized.description,
            normalized.category,
            normalized.deadline,
            normalized.priority,
            normalized.status,
          ]
        );
      }

      await db.runAsync(
        'INSERT OR IGNORE INTO metadata (key, value) VALUES (?, ?)',
        [INITIALIZATION_MARKER, '1']
      );
    });
    return;
  }

  await db.runAsync(
    'INSERT OR IGNORE INTO metadata (key, value) VALUES (?, ?)',
    [INITIALIZATION_MARKER, '1']
  );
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

    await seedInitialTasksIfNeeded(db);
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

export async function initializeTaskStorage() {
  await getDatabase();
  return true;
}

export async function addTask(task) {
  try {
    const normalized = normalizeTask(task);
    const db = await getDatabase();

    await db.runAsync(
      `INSERT INTO tasks
       (id, title, description, category, deadline, priority, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        normalized.id,
        normalized.title,
        normalized.description,
        normalized.category,
        normalized.deadline,
        normalized.priority,
        normalized.status,
      ]
    );

    return normalized;
  } catch (error) {
    if (error instanceof TaskStorageError) throw error;
    throw createStorageError('Failed to add task', error);
  }
}

export async function getTasks() {
  try {
    const db = await getDatabase();
    const storedTasks = await db.getAllAsync(
      `SELECT id, title, description, category, deadline, priority, status
       FROM tasks
       ORDER BY rowid DESC`
    );

    return storedTasks.reduce((validTasks, task) => {
      const validTask = validateStoredTask(task);
      if (validTask) validTasks.push(validTask);
      return validTasks;
    }, []);
  } catch (error) {
    if (error instanceof TaskStorageError) throw error;
    throw createStorageError('Failed to read tasks', error);
  }
}

export async function getTaskById(id) {
  try {
    if (typeof id !== 'string' || id.trim() === '') {
      throw new TaskStorageError('Task ID must be a non-empty string.');
    }

    const db = await getDatabase();
    const storedTask = await db.getFirstAsync(
      `SELECT id, title, description, category, deadline, priority, status
       FROM tasks
       WHERE id = ?`,
      [id]
    );

    if (!storedTask) return null;

    const validTask = validateStoredTask(storedTask);
    if (!validTask) {
      throw new TaskStorageError(
        `Stored task ${id} contains invalid data. No destructive recovery was performed.`
      );
    }

    return validTask;
  } catch (error) {
    if (error instanceof TaskStorageError) throw error;
    throw createStorageError('Failed to read task by ID', error);
  }
}

export async function updateTask(id, changes) {
  try {
    if (typeof id !== 'string' || id.trim() === '') {
      throw new TaskStorageError('Task ID must be a non-empty string.');
    }
    if (!changes || typeof changes !== 'object') {
      throw new TaskStorageError('Task changes must be an object.');
    }

    const changeKeys = Object.keys(changes);
    const unsupportedKeys = changeKeys.filter((key) => !TASK_FIELDS.has(key));

    if (unsupportedKeys.length > 0) {
      throw new TaskStorageError(
        `Unsupported task fields: ${unsupportedKeys.join(', ')}`
      );
    }
    if (changeKeys.length === 0) {
      throw new TaskStorageError('At least one task field must be updated.');
    }

    const db = await getDatabase();
    const existingTask = await db.getFirstAsync(
      `SELECT id, title, description, category, deadline, priority, status
       FROM tasks
       WHERE id = ?`,
      [id]
    );

    if (!existingTask) return null;

    const updatedTask = normalizeTask({ ...existingTask, ...changes, id });

    await db.runAsync(
      `UPDATE tasks
       SET title = ?, description = ?, category = ?, deadline = ?, priority = ?, status = ?
       WHERE id = ?`,
      [
        updatedTask.title,
        updatedTask.description,
        updatedTask.category,
        updatedTask.deadline,
        updatedTask.priority,
        updatedTask.status,
        id,
      ]
    );

    return updatedTask;
  } catch (error) {
    if (error instanceof TaskStorageError) throw error;
    throw createStorageError('Failed to update task', error);
  }
}

export async function deleteTask(id) {
  try {
    if (typeof id !== 'string' || id.trim() === '') {
      throw new TaskStorageError('Task ID must be a non-empty string.');
    }

    const db = await getDatabase();
    const result = await db.runAsync('DELETE FROM tasks WHERE id = ?', [id]);
    return result.changes > 0;
  } catch (error) {
    if (error instanceof TaskStorageError) throw error;
    throw createStorageError('Failed to delete task', error);
  }
}
