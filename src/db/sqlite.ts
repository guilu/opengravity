import Database from 'better-sqlite3';
import { ENV } from '../config.js';

const db = new Database(ENV.DB_PATH);

// Initialize database schema for conversation history
db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    timestamp INTEGER DEFAULT (unixepoch())
  )
`);

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export const dbService = {
  addMessage(userId: number, role: 'system' | 'user' | 'assistant', content: string) {
    const stmt = db.prepare('INSERT INTO messages (user_id, role, content) VALUES (?, ?, ?)');
    stmt.run(userId, role, content);
  },

  getHistory(userId: number, limit = 50): Message[] {
    const stmt = db.prepare(`
      SELECT role, content 
      FROM messages 
      WHERE user_id = ? 
      ORDER BY timestamp ASC 
      LIMIT ?
    `);
    const rows = stmt.all(userId, limit) as { role: 'system' | 'user' | 'assistant', content: string }[];
    return rows;
  },

  clearHistory(userId: number) {
    const stmt = db.prepare('DELETE FROM messages WHERE user_id = ?');
    stmt.run(userId);
  }
};
