import { beforeEach, describe, expect, it } from 'vitest';
import { NOW, bearer, buildTestContext, sampleEvent } from './helpers';

describe('Bookings API', () => {
  let ctx: ReturnType<typeof buildTestContext>;
  let admin: string;
  let user: string;
  let eventId: number;

  beforeEach(async () => {
    ctx = buildTestContext();
    admin = await ctx.loginAdmin();
    user = await ctx.registerUser();
    const res = await ctx.api
      .post('/api/events')
      .set(bearer(admin))
      .send(sampleEvent({ availableSeats: 10 }));
    eventId = res.body.id;
  });

  const book = (tickets: unknown, token = user, id = eventId) =>
    ctx.api.post(`/api/events/${id}/book`).set(bearer(token)).send({ tickets });

  const cancel = (bookingId: number, token = user) =>
    ctx.api.post(`/api/bookings/${bookingId}/cancel`).set(bearer(token));

  const myBookings = async (token = user) =>
    (await ctx.api.get('/api/bookings/me').set(bearer(token))).body;

  const seats = async () => {
    const res = await ctx.api.get('/api/events/search').set(bearer(user));
    return res.body.find((e: { id: number }) => e.id === eventId).availableSeats;
  };

  describe('POST /api/events/:id/book', () => {
    it('records the booking and reduces the seats', async () => {
      const res = await book(3);

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        userId: expect.any(Number),
        eventId,
        tickets: 3,
        totalPrice: 1498.5,
        bookedAt: NOW.toISOString(),
        status: 'confirmed',
      });
      expect(await seats()).toBe(7);
    });

    it('keeps the price paid even if the ticket price changes later', async () => {
      await book(2);
      await ctx.api.put(`/api/events/${eventId}`).set(bearer(admin)).send({ ticketPrice: 900 });

      expect((await myBookings())[0].totalPrice).toBe(999);
    });

    it('allows booking exactly the remaining seats, then reports sold out', async () => {
      expect((await book(10)).status).toBe(201);

      const res = await book(1);

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/sold out/i);
    });

    it('rejects more tickets than are available and changes nothing', async () => {
      const res = await book(11);

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/only 10 seats/i);
      expect(await seats()).toBe(10);
      expect(await myBookings()).toEqual([]);
    });

    it.each([0, -2, 1.5, '2', null, undefined])(
      'rejects %j as a ticket count and changes nothing',
      async (tickets) => {
        const res = await book(tickets);

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/whole number/i);
        expect(await seats()).toBe(10);
      },
    );

    it.each([
      ['has just started', '2027-01-10T18:00:00.000Z'],
      ['is over', '2027-02-01T00:00:00.000Z'],
    ])('refuses an event that %s', async (_label, now) => {
      ctx.setNow(now);

      const res = await book(1);

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/already started/i);
      expect(await seats()).toBe(10);
    });

    it('returns 404 for an unknown event', async () => {
      expect((await book(1, user, 999)).status).toBe(404);
    });

    it('requires authentication', async () => {
      const res = await ctx.api.post(`/api/events/${eventId}/book`).send({ tickets: 1 });

      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    const addSeats = (value: unknown, token = admin) =>
      ctx.api.post(`/api/events/${eventId}/add-seats`).set(bearer(token)).send({ seats: value });

    it('lets an admin add seats', async () => {
      const res = await addSeats(50);

      expect(res.status).toBe(200);
      expect(res.body.availableSeats).toBe(60);
    });

    it.each([0, -5, 2.5, '5'])('rejects %j seats', async (value) => {
      expect((await addSeats(value)).status).toBe(400);
      expect(await seats()).toBe(10);
    });

    it('is forbidden for normal users', async () => {
      expect((await addSeats(5, user)).status).toBe(403);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('shows only my bookings, newest first, with event details', async () => {
      const other = await ctx.registerUser('ravi@example.com');
      await book(1);
      await book(5, other);
      await book(2);

      const mine = await myBookings();

      expect(mine.map((b: { tickets: number }) => b.tickets)).toEqual([2, 1]);
      expect(mine[0].event).toEqual({
        name: 'Rock Night',
        code: 'ROCK-01',
        venue: 'City Arena',
        startsAt: '2027-01-10T18:00:00.000Z',
      });
      expect(mine[0].cancellable).toBe(true);
    });

    it('marks bookings as not cancellable once the event starts', async () => {
      await book(1);
      ctx.setNow('2027-01-10T18:00:00.000Z');

      expect((await myBookings())[0].cancellable).toBe(false);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    let bookingId: number;
    beforeEach(async () => {
      bookingId = (await book(4)).body.id;
    });

    it('cancels the booking and returns the seats', async () => {
      const res = await cancel(bookingId);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ status: 'cancelled', cancellable: false });
      expect(await seats()).toBe(10);
    });

    it('cannot be done twice', async () => {
      await cancel(bookingId);

      const res = await cancel(bookingId);

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/already cancelled/i);
      expect(await seats()).toBe(10);
    });

    it('is refused for anyone but the owner, even an admin', async () => {
      const other = await ctx.registerUser('ravi@example.com');

      for (const token of [other, admin]) {
        expect((await cancel(bookingId, token)).status).toBe(403);
      }
      expect(await seats()).toBe(6);
    });

    it('is refused once the event has started', async () => {
      ctx.setNow('2027-01-10T18:00:00.000Z');

      const res = await cancel(bookingId);

      expect(res.status).toBe(409);
      expect(await seats()).toBe(6);
    });

    it('returns 404 for an unknown booking', async () => {
      expect((await cancel(999)).status).toBe(404);
    });
  });

  describe('deleting an event that has bookings', () => {
    const remove = () => ctx.api.delete(`/api/events/${eventId}`).set(bearer(admin));

    it('is refused while upcoming tickets are still confirmed', async () => {
      await book(2);

      const res = await remove();

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/confirmed bookings/i);
    });

    it('is allowed after cancellation and keeps the booking history', async () => {
      const { body } = await book(2);
      await cancel(body.id);

      expect((await remove()).status).toBe(204);
      expect(await myBookings()).toHaveLength(1);
    });

    it('is allowed for a past event', async () => {
      await book(2);
      ctx.setNow('2027-02-01T00:00:00.000Z');

      expect((await remove()).status).toBe(204);
    });
  });
});
