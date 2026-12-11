import { vi } from 'vitest';
import type { Booking, Event } from '../src/types';

type Handler = (body: unknown, url: URL) => { status?: number; body?: unknown };

/** Replaces fetch with a tiny router keyed by "METHOD /path". */
export function fakeApi(routes: Record<string, Handler>) {
  const calls: { key: string; body: unknown; url: URL }[] = [];
  vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => {
    const url = new URL(input, 'http://localhost');
    const key = `${init.method ?? 'GET'} ${url.pathname}`;
    const body = init.body ? JSON.parse(init.body as string) : undefined;
    calls.push({ key, body, url });
    const handler = routes[key];
    if (!handler) throw new Error(`Unexpected request: ${key}`);
    const { status = 200, body: payload } = handler(body, url);
    return new Response(status === 204 ? null : JSON.stringify(payload), { status });
  });
  return calls;
}

export const signInAs = (role: 'user' | 'admin') =>
  localStorage.setItem(
    'session',
    JSON.stringify({ token: 't', user: { id: 1, name: 'Asha', email: 'a@x.com', role } }),
  );

export const event = (overrides: Partial<Event> = {}): Event => ({
  id: 1,
  code: 'ROCK-01',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  startsAt: '2099-01-10T18:00:00.000Z',
  ticketPrice: 500,
  availableSeats: 10,
  ...overrides,
});

export const booking = (overrides: Partial<Booking> = {}): Booking => ({
  id: 7,
  eventId: 1,
  tickets: 2,
  totalPrice: 1000,
  bookedAt: '2026-12-01T10:00:00.000Z',
  status: 'confirmed',
  cancellable: true,
  event: { name: 'Rock Night', code: 'ROCK-01', venue: 'City Arena', startsAt: '2099-01-10T18:00:00.000Z' },
  ...overrides,
});
