import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import Database from 'better-sqlite3';

export type Db = Database.Database;

/**
 * Money is stored as integer paise to avoid floating point errors.
 * Dates are stored as UTC ISO-8601 strings, which sort chronologically.
 */
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL CHECK (role IN ('user', 'admin'))
  );

  CREATE TABLE IF NOT EXISTS events (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    code               TEXT NOT NULL COLLATE NOCASE,
    name               TEXT NOT NULL,
    venue              TEXT NOT NULL,
    category           TEXT NOT NULL,
    starts_at          TEXT NOT NULL,
    ticket_price_paise INTEGER NOT NULL CHECK (ticket_price_paise >= 0),
    available_seats    INTEGER NOT NULL CHECK (available_seats >= 0),
    deleted_at         TEXT
  );

  -- Deleted events are kept for booking history, so only live codes must be unique.
  CREATE UNIQUE INDEX IF NOT EXISTS events_live_code ON events (code) WHERE deleted_at IS NULL;

  CREATE TABLE IF NOT EXISTS bookings (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users (id),
    event_id          INTEGER NOT NULL REFERENCES events (id),
    tickets           INTEGER NOT NULL CHECK (tickets >= 1),
    total_price_paise INTEGER NOT NULL,
    booked_at         TEXT NOT NULL,
    status            TEXT NOT NULL CHECK (status IN ('confirmed', 'cancelled'))
  );
`;

export function createDatabase(file: string): Db {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  return db;
}
