import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, buildTestContext, sampleEvent } from './helpers';

describe('Events API', () => {
  let ctx: ReturnType<typeof buildTestContext>;
  let admin: string;
  let user: string;

  beforeEach(async () => {
    ctx = buildTestContext();
    admin = await ctx.loginAdmin();
    user = await ctx.registerUser();
  });

  const create = (overrides = {}, token = admin) =>
    ctx.api.post('/api/events').set(bearer(token)).send(sampleEvent(overrides));

  describe('POST /api/events', () => {
    it('lets an admin add an event with every required field', async () => {
      const res = await create();

      expect(res.status).toBe(201);
      expect(res.body).toEqual({ id: expect.any(Number), ...sampleEvent() });
    });

    it('is forbidden for normal users', async () => {
      const res = await create({}, user);

      expect(res.status).toBe(403);
    });

    it('rejects a duplicate event code, ignoring case', async () => {
      await create();

      const res = await create({ code: 'rock-01', name: 'Another' });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/code ROCK-01 already exists/i);
    });

    it.each([
      ['empty code', { code: '' }],
      ['empty name', { name: ' ' }],
      ['empty venue', { venue: '' }],
      ['unknown category', { category: 'picnic' }],
      ['date without a timezone', { startsAt: '2027-01-10T18:00:00' }],
      ['negative price', { ticketPrice: -1 }],
      ['price with three decimals', { ticketPrice: 10.555 }],
      ['fractional seats', { availableSeats: 1.5 }],
      ['negative seats', { availableSeats: -1 }],
    ])('rejects %s', async (_label, overrides) => {
      const res = await create(overrides);

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/events', () => {
    it('lists only upcoming events, soonest first', async () => {
      await create({ code: 'LATER', startsAt: '2027-03-01T10:00:00.000Z' });
      await create({ code: 'SOON', startsAt: '2026-12-20T10:00:00.000Z' });
      await create({ code: 'PAST', startsAt: '2026-12-01T10:00:00.000Z' });

      const res = await ctx.api.get('/api/events').set(bearer(user));

      expect(res.status).toBe(200);
      expect(res.body.map((e: { code: string }) => e.code)).toEqual(['SOON', 'LATER']);
    });
  });

  describe('PUT /api/events/:id', () => {
    it('lets an admin change selected details', async () => {
      const { body } = await create();

      const res = await ctx.api
        .put(`/api/events/${body.id}`)
        .set(bearer(admin))
        .send({ name: 'Rock Night II', ticketPrice: 600 });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ ...body, name: 'Rock Night II', ticketPrice: 600 });
    });

    it('allows an event to keep its own code', async () => {
      const { body } = await create();

      const res = await ctx.api.put(`/api/events/${body.id}`).set(bearer(admin)).send({ code: 'ROCK-01' });

      expect(res.status).toBe(200);
    });

    it('rejects a code that belongs to another event', async () => {
      await create();
      const { body } = await create({ code: 'JAZZ-01' });

      const res = await ctx.api.put(`/api/events/${body.id}`).set(bearer(admin)).send({ code: 'ROCK-01' });

      expect(res.status).toBe(409);
    });

    it('rejects an empty update', async () => {
      const { body } = await create();

      const res = await ctx.api.put(`/api/events/${body.id}`).set(bearer(admin)).send({});

      expect(res.status).toBe(400);
    });

    it('returns 404 for an unknown or non-numeric id', async () => {
      for (const id of ['999', 'abc']) {
        const res = await ctx.api.put(`/api/events/${id}`).set(bearer(admin)).send({ name: 'x' });
        expect(res.status).toBe(404);
      }
    });

    it('is forbidden for normal users', async () => {
      const { body } = await create();

      const res = await ctx.api.put(`/api/events/${body.id}`).set(bearer(user)).send({ name: 'x' });

      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('lets an admin delete an event and frees its code', async () => {
      const { body } = await create();

      const res = await ctx.api.delete(`/api/events/${body.id}`).set(bearer(admin));
      const list = await ctx.api.get('/api/events').set(bearer(user));

      expect(res.status).toBe(204);
      expect(list.body).toEqual([]);
      expect((await create()).status).toBe(201);
    });

    it('returns 404 when the event is already gone', async () => {
      const { body } = await create();
      await ctx.api.delete(`/api/events/${body.id}`).set(bearer(admin));

      const res = await ctx.api.delete(`/api/events/${body.id}`).set(bearer(admin));

      expect(res.status).toBe(404);
    });

    it('is forbidden for normal users', async () => {
      const { body } = await create();

      const res = await ctx.api.delete(`/api/events/${body.id}`).set(bearer(user));

      expect(res.status).toBe(403);
    });
  });
});
