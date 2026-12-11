import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config';
import { createDatabase } from '../src/db/database';
import { seedDatabase } from '../src/db/seed-data';
import { NOW } from './helpers';

describe('loadConfig', () => {
  it('has working defaults for local development', () => {
    expect(loadConfig({})).toMatchObject({ port: 4000, databaseFile: 'data/tickets.db' });
  });

  it('refuses to run in production without a JWT secret', () => {
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(/JWT_SECRET/);
  });

  it('refuses to run in production with the default admin password', () => {
    expect(() => loadConfig({ NODE_ENV: 'production', JWT_SECRET: 'x'.repeat(32) })).toThrow(
      /ADMIN_PASSWORD/,
    );
  });
});

describe('seedDatabase', () => {
  const count = (db: ReturnType<typeof createDatabase>, table: string) =>
    (db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n;

  it('creates the admin and demo events once, however often it runs', () => {
    const db = createDatabase(':memory:');
    const admin = { name: 'Admin', email: 'admin@example.com', password: 'admin12345' };

    seedDatabase(db, admin, NOW);
    const events = count(db, 'events');
    seedDatabase(db, admin, NOW);

    expect(events).toBeGreaterThanOrEqual(6);
    expect(count(db, 'events')).toBe(events);
    expect(count(db, 'users')).toBe(1);
  });
});
