import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, buildTestContext, sampleEvent } from './helpers';

describe('GET /api/events/search', () => {
  let ctx: ReturnType<typeof buildTestContext>;
  let user: string;

  beforeEach(async () => {
    ctx = buildTestContext();
    const admin = await ctx.loginAdmin();
    user = await ctx.registerUser();
    const events = [
      sampleEvent({ code: 'ROCK', name: 'Rock Night', venue: 'City Arena', category: 'concert',
        startsAt: '2027-01-10T18:00:00.000Z', ticketPrice: 500 }),
      sampleEvent({ code: 'DEVS', name: 'Dev Summit', venue: 'Tech Park', category: 'conference',
        startsAt: '2027-02-05T09:00:00.000Z', ticketPrice: 2000 }),
      sampleEvent({ code: 'FINAL', name: '100% Cricket Final', venue: 'City Stadium', category: 'sports',
        startsAt: '2027-03-20T14:00:00.000Z', ticketPrice: 1200 }),
    ];
    for (const event of events) {
      await ctx.api.post('/api/events').set(bearer(admin)).send(event);
    }
  });

  const codes = async (query: Record<string, string>) => {
    const res = await ctx.api.get('/api/events/search').query(query).set(bearer(user));
    expect(res.status).toBe(200);
    return res.body.map((e: { code: string }) => e.code);
  };

  it.each([
    ['part of the name, any case', { name: 'rock' }, ['ROCK']],
    ['venue', { venue: 'city' }, ['ROCK', 'FINAL']],
    ['category', { category: 'conference' }, ['DEVS']],
    ['start of a date range', { from: '2027-02-01' }, ['DEVS', 'FINAL']],
    ['end date, including that whole day', { to: '2027-02-05' }, ['ROCK', 'DEVS']],
    ['minimum price, inclusive', { minPrice: '1200' }, ['DEVS', 'FINAL']],
    ['maximum price, inclusive', { maxPrice: '1200' }, ['ROCK', 'FINAL']],
    ['several filters together', { venue: 'city', maxPrice: '600' }, ['ROCK']],
    ['a literal % character', { name: '%' }, ['FINAL']],
  ])('filters by %s', async (_label, query, expected) => {
    expect(await codes(query)).toEqual(expected);
  });

  it('treats blank filters as not set', async () => {
    expect(await codes({ name: '', category: '', minPrice: '' })).toHaveLength(3);
  });

  it('also finds events that have already started', async () => {
    ctx.setNow('2027-02-01T00:00:00.000Z');

    expect(await codes({ name: 'rock' })).toEqual(['ROCK']);
  });

  it.each([
    ['an unknown category', { category: 'picnic' }],
    ['a price that is not a number', { minPrice: 'abc' }],
    ['an unreadable date', { from: 'tomorrow' }],
    ['a reversed price range', { minPrice: '10', maxPrice: '5' }],
    ['a reversed date range', { from: '2027-03-01', to: '2027-01-01' }],
  ])('rejects %s', async (_label, query) => {
    const res = await ctx.api.get('/api/events/search').query(query).set(bearer(user));

    expect(res.status).toBe(400);
  });
});
