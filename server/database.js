const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new Database(path.join(__dirname, 'academy.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    age INTEGER,
    group_name TEXT,
    phone TEXT,
    join_date TEXT,
    avatar_letter TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    grade TEXT NOT NULL CHECK(grade IN ('excellent','very_good','good','repeat')),
    surah TEXT NOT NULL,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    month TEXT NOT NULL,
    paid INTEGER DEFAULT 0,
    paid_at TEXT,
    UNIQUE(student_id, month),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

const existing = db.prepare("SELECT key FROM settings WHERE key = 'admin_password_hash'").get();
if (!existing) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)").run('admin_password_hash', hash);
  db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)").run('subscription_fee', '200');
  db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)").run('academy_name', 'دار تحفيظ القرآن الكريم');
}

module.exports = db;
