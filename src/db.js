import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..');
const DB_DIR = path.join(ROOT, 'data');
export const DB_PATH = process.env.BOTFACTORY_DB || path.join(DB_DIR, 'botfactory.db');

fs.mkdirSync(DB_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','agent','client')),
  job_title TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  photo TEXT NOT NULL DEFAULT '',
  agent_id INTEGER,
  client_id INTEGER
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS clients (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  photo TEXT NOT NULL DEFAULT '',
  plan TEXT NOT NULL,
  since TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS agents (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  shift TEXT NOT NULL,
  photo TEXT NOT NULL DEFAULT '',
  resolved INTEGER NOT NULL DEFAULT 0,
  hired_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS bots (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  purpose TEXT NOT NULL,
  channel TEXT NOT NULL,
  status TEXT NOT NULL,
  client_id INTEGER NOT NULL REFERENCES clients(id),
  agent_id INTEGER REFERENCES agents(id),
  conversations INTEGER NOT NULL DEFAULT 0,
  resolved_pct INTEGER NOT NULL DEFAULT 0,
  response_sec INTEGER NOT NULL DEFAULT 0,
  photo TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL DEFAULT 'العربية',
  created_at TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS conversations (
  id INTEGER PRIMARY KEY,
  bot_id INTEGER NOT NULL REFERENCES bots(id),
  channel TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_photo TEXT NOT NULL DEFAULT '',
  last_message TEXT NOT NULL,
  status TEXT NOT NULL,
  sentiment TEXT NOT NULL,
  messages_count INTEGER NOT NULL DEFAULT 0,
  handled_by TEXT NOT NULL DEFAULT 'البوت',
  started_at TEXT NOT NULL,
  agent_id INTEGER REFERENCES agents(id)
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES conversations(id),
  role TEXT NOT NULL,
  body TEXT NOT NULL,
  ts TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS knowledge (
  id INTEGER PRIMARY KEY,
  bot_id INTEGER NOT NULL REFERENCES bots(id),
  title TEXT NOT NULL,
  kind TEXT NOT NULL,
  content TEXT NOT NULL,
  hits INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'منشور'
);

CREATE TABLE IF NOT EXISTS flows (
  id INTEGER PRIMARY KEY,
  bot_id INTEGER NOT NULL REFERENCES bots(id),
  name TEXT NOT NULL,
  steps INTEGER NOT NULL,
  runs INTEGER NOT NULL DEFAULT 0,
  completion_pct INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS integrations (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT NOT NULL,
  status TEXT NOT NULL,
  events INTEGER NOT NULL DEFAULT 0,
  connected_at TEXT,
  photo TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY,
  ref TEXT NOT NULL UNIQUE,
  client_id INTEGER NOT NULL REFERENCES clients(id),
  plan TEXT NOT NULL,
  amount REAL NOT NULL,
  due_day TEXT NOT NULL,
  paid_day TEXT,
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_stats (
  day TEXT PRIMARY KEY,
  conversations INTEGER NOT NULL,
  resolved INTEGER NOT NULL,
  handoffs INTEGER NOT NULL
);
`;

export function one(sql, ...params) { return db.prepare(sql).get(...params); }
export function all(sql, ...params) { return db.prepare(sql).all(...params); }
export function run(sql, ...params) { return db.prepare(sql).run(...params); }

export function isSeeded() {
  try {
    const row = one("SELECT name FROM sqlite_master WHERE type='table' AND name='bots'");
    if (!row) return false;
    return one('SELECT count(*) AS n FROM bots').n > 0;
  } catch { return false; }
}

export function createSchema() { db.exec(SCHEMA); }

export function getSetting(key, fallback = '') {
  const row = one('SELECT value FROM settings WHERE key = ?', key);
  return row ? row.value : fallback;
}

export function setSetting(key, value) {
  run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, String(value));
}
