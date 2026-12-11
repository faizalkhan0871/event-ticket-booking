import request from 'supertest';
import { createApp } from '../src/app';
import { createDatabase } from '../src/db/database';
import { ensureAdmin } from '../src/services/auth.service';

export const NOW = new Date('2026-12-15T10:00:00.000Z');

/** Builds an isolated app with its own database and a controllable clock. */
export function buildTestContext() {
  const db = createDatabase(':memory:'); // tests only; the running app uses a file
  let now = NOW;
  const app = createApp({ db, jwtSecret: 'test-secret', clock: () => now });
  const api = request(app);

  const registerUser = async (email = 'asha@example.com') => {
    const res = await api
      .post('/api/auth/register')
      .send({ name: 'Asha', email, password: 'password123' });
    return res.body.token as string;
  };

  const loginAdmin = async () => {
    ensureAdmin(db, { name: 'Admin', email: 'admin@example.com', password: 'admin12345' });
    const res = await api
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'admin12345' });
    return res.body.token as string;
  };

  return {
    api,
    db,
    registerUser,
    loginAdmin,
    setNow: (date: string) => {
      now = new Date(date);
    },
  };
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export const sampleEvent = (overrides: Record<string, unknown> = {}) => ({
  code: 'ROCK-01',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  startsAt: '2027-01-10T18:00:00.000Z',
  ticketPrice: 499.5,
  availableSeats: 100,
  ...overrides,
});
