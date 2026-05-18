const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname, 'db');
const dbPath = path.join(dbDir, 'votes.db');

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    year INTEGER,
    genre TEXT
  );

  CREATE TABLE IF NOT EXISTS votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    choice TEXT NOT NULL CHECK(choice IN ('yes', 'no')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(item_id, session_id),
    FOREIGN KEY (item_id) REFERENCES items(id)
  );
`);

module.exports = db;
