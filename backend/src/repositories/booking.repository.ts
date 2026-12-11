import type { Db } from '../db/database';
import type { Booking, BookingStatus, BookingWithEvent } from '../domain/booking';
import { toPaise, toRupees } from '../domain/money';

/** Joins deleted events too, so a user's history never disappears. */
const SELECT = `
  SELECT b.id, b.user_id AS userId, b.event_id AS eventId, b.tickets,
         b.total_price_paise AS totalPricePaise, b.booked_at AS bookedAt, b.status,
         e.name, e.code, e.venue, e.starts_at AS startsAt
  FROM bookings b JOIN events e ON e.id = b.event_id`;

type BookingRow = Omit<Booking, 'totalPrice'> &
  BookingWithEvent['event'] & { totalPricePaise: number };

const toBooking = ({ totalPricePaise, name, code, venue, startsAt, ...row }: BookingRow): BookingWithEvent => ({
  ...row,
  totalPrice: toRupees(totalPricePaise),
  event: { name, code, venue, startsAt },
});

export class BookingRepository {
  constructor(private readonly db: Db) {}

  findById(id: number): BookingWithEvent | undefined {
    const row = this.db.prepare(`${SELECT} WHERE b.id = ?`).get(id);
    return row ? toBooking(row as BookingRow) : undefined;
  }

  findByUser(userId: number): BookingWithEvent[] {
    const rows = this.db
      .prepare(`${SELECT} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`)
      .all(userId);
    return (rows as BookingRow[]).map(toBooking);
  }

  hasConfirmedForEvent(eventId: number): boolean {
    return !!this.db
      .prepare("SELECT 1 FROM bookings WHERE event_id = ? AND status = 'confirmed' LIMIT 1")
      .get(eventId);
  }

  create(booking: Omit<Booking, 'id'>): BookingWithEvent {
    const { totalPrice, ...rest } = booking;
    const { lastInsertRowid } = this.db
      .prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, total_price_paise, booked_at, status)
         VALUES (@userId, @eventId, @tickets, @totalPricePaise, @bookedAt, @status)`,
      )
      .run({ ...rest, totalPricePaise: toPaise(totalPrice) });
    return this.findById(Number(lastInsertRowid))!;
  }

  setStatus(id: number, status: BookingStatus): void {
    this.db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, id);
  }
}
