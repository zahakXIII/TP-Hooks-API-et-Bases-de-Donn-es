import * as SQLite from 'expo-sqlite';

let db = null;

const ensureDb = async () => {
  if (!db) {
    db = await SQLite.openDatabaseAsync('notes.db');
  }
  return db;
};

export const initDB = async () => {
  const database = await ensureDb();
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT
    );
  `);
};

export const addNote = async (text) => {
  const database = await ensureDb();
  await database.runAsync('INSERT INTO notes (text) VALUES (?);', [text]);
};

export const getNotes = async () => {
  const database = await ensureDb();
  const result = await database.getAllAsync('SELECT * FROM notes;');
  return result;
};

export const updateNote = async (id, newText) => {
  const database = await ensureDb();
  await database.runAsync('UPDATE notes SET text = ? WHERE id = ?;', [newText, id]);
};

export const deleteNote = async (id) => {
  const database = await ensureDb();
  await database.runAsync('DELETE FROM notes WHERE id = ?;', [id]);
};
