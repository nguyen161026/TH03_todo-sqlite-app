import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';

const WEB_STORAGE_KEY = 'todos_th03_web_v1';
let dbPromise = null;

async function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('todos_th03.db').catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

function readWebTodos() {
  try {
    const raw = window.localStorage.getItem(WEB_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeWebTodos(rows) {
  window.localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(rows));
}

export async function initDatabase() {
  if (Platform.OS === 'web') {
    if (!window.localStorage.getItem(WEB_STORAGE_KEY)) {
      writeWebTodos([]);
    }
    return;
  }

  const db = await getDb();
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      normalized_title TEXT NOT NULL,
      notes TEXT DEFAULT '',
      completed INTEGER NOT NULL DEFAULT 0,
      priority TEXT NOT NULL DEFAULT 'normal',
      updated_at TEXT NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_todos_normalized_title
      ON todos(normalized_title);
  `);
}

export async function getTodos(searchQuery = '', filter = 'all') {
  const q = searchQuery.trim().toLowerCase();

  if (Platform.OS === 'web') {
    return readWebTodos()
      .filter((item) => {
        if (filter === 'active' && item.completed) return false;
        if (filter === 'completed' && !item.completed) return false;
        if (!q) return true;
        return (
          String(item.title || '').toLowerCase().includes(q) ||
          String(item.notes || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => Number(a.completed) - Number(b.completed) || b.id - a.id);
  }

  const db = await getDb();
  const conditions = [];
  const params = [];

  if (filter === 'active') conditions.push('completed = 0');
  else if (filter === 'completed') conditions.push('completed = 1');

  if (q) {
    conditions.push('(LOWER(title) LIKE ? OR LOWER(notes) LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return db.getAllAsync(
    `SELECT * FROM todos ${whereSql} ORDER BY completed ASC, id DESC`,
    params
  );
}

export async function addTodo({ title, notes = '', priority = 'normal' }) {
  const cleanTitle = title.trim();
  const normalizedTitle = cleanTitle.toLowerCase();
  const updatedAt = new Date().toLocaleString('vi-VN');

  if (Platform.OS === 'web') {
    const rows = readWebTodos();
    const exists = rows.some((r) => r.normalized_title === normalizedTitle);
    if (exists) throw new Error('DUPLICATE_TITLE');

    const newItem = {
      id: Date.now(),
      title: cleanTitle,
      normalized_title: normalizedTitle,
      notes: notes.trim(),
      completed: 0,
      priority,
      updated_at: updatedAt,
    };
    writeWebTodos([newItem, ...rows]);
    return { id: newItem.id };
  }

  const db = await getDb();
  try {
    const result = await db.runAsync(
      `INSERT INTO todos (title, normalized_title, notes, completed, priority, updated_at)
       VALUES (?, ?, ?, 0, ?, ?)`,
      [cleanTitle, normalizedTitle, notes.trim(), priority, updatedAt]
    );
    return { id: result.lastInsertRowId };
  } catch (err) {
    const msg = String(err?.message || '');
    if (msg.includes('UNIQUE') || msg.includes('constraint') || msg.includes('SQLITE_CONSTRAINT')) {
      throw new Error('DUPLICATE_TITLE');
    }
    throw err;
  }
}

export async function updateTodo(id, { title, notes = '', priority = 'normal' }) {
  const cleanTitle = title.trim();
  const normalizedTitle = cleanTitle.toLowerCase();
  const updatedAt = new Date().toLocaleString('vi-VN');

  if (Platform.OS === 'web') {
    const rows = readWebTodos();
    const dup = rows.some((r) => r.id !== id && r.normalized_title === normalizedTitle);
    if (dup) throw new Error('DUPLICATE_TITLE');

    const next = rows.map((r) =>
      r.id === id
        ? {
            ...r,
            title: cleanTitle,
            normalized_title: normalizedTitle,
            notes: notes.trim(),
            priority,
            updated_at: updatedAt,
          }
        : r
    );
    writeWebTodos(next);
    return;
  }

  const db = await getDb();
  try {
    await db.runAsync(
      `UPDATE todos
       SET title = ?, normalized_title = ?, notes = ?, priority = ?, updated_at = ?
       WHERE id = ?`,
      [cleanTitle, normalizedTitle, notes.trim(), priority, updatedAt, id]
    );
  } catch (err) {
    const msg = String(err?.message || '');
    if (msg.includes('UNIQUE') || msg.includes('constraint') || msg.includes('SQLITE_CONSTRAINT')) {
      throw new Error('DUPLICATE_TITLE');
    }
    throw err;
  }
}

export async function toggleTodoCompleted(id, currentCompleted) {
  const nextValue = currentCompleted ? 0 : 1;
  const updatedAt = new Date().toLocaleString('vi-VN');

  if (Platform.OS === 'web') {
    const rows = readWebTodos().map((r) =>
      r.id === id ? { ...r, completed: nextValue, updated_at: updatedAt } : r
    );
    writeWebTodos(rows);
    return;
  }

  const db = await getDb();
  await db.runAsync(
    `UPDATE todos SET completed = ?, updated_at = ? WHERE id = ?`,
    [nextValue, updatedAt, id]
  );
}

export async function deleteTodo(id) {
  if (Platform.OS === 'web') {
    const rows = readWebTodos().filter((r) => r.id !== id);
    writeWebTodos(rows);
    return;
  }

  const db = await getDb();
  await db.runAsync(`DELETE FROM todos WHERE id = ?`, [id]);
}