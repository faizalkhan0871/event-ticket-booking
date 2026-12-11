import type { Db } from '../db/database';
import type { Event, EventDetails } from '../domain/event';
import { toPaise, toRupees } from '../domain/money';

const SELECT = `
  SELECT id, code, name, venue, category, starts_at AS startsAt,
         ticket_price_paise AS ticketPricePaise, available_seats AS availableSeats
  FROM events`;

type EventRow = Omit<Event, 'ticketPrice'> & { ticketPricePaise: number };

const toEvent = ({ ticketPricePaise, ...row }: EventRow): Event => ({
  ...row,
  ticketPrice: toRupees(ticketPricePaise),
});

const toParams = ({ ticketPrice, ...details }: EventDetails) => ({
  ...details,
  ticketPricePaise: toPaise(ticketPrice),
});

export class EventRepository {
  constructor(private readonly db: Db) {}

  findById(id: number): Event | undefined {
    const row = this.db.prepare(`${SELECT} WHERE id = ? AND deleted_at IS NULL`).get(id);
    return row ? toEvent(row as EventRow) : undefined;
  }

  findByCode(code: string): Event | undefined {
    const row = this.db.prepare(`${SELECT} WHERE code = ? AND deleted_at IS NULL`).get(code);
    return row ? toEvent(row as EventRow) : undefined;
  }

  findStartingAfter(instant: string): Event[] {
    const rows = this.db
      .prepare(`${SELECT} WHERE deleted_at IS NULL AND starts_at > ? ORDER BY starts_at, id`)
      .all(instant);
    return (rows as EventRow[]).map(toEvent);
  }

  create(details: EventDetails): Event {
    const { lastInsertRowid } = this.db
      .prepare(
        `INSERT INTO events (code, name, venue, category, starts_at, ticket_price_paise, available_seats)
         VALUES (@code, @name, @venue, @category, @startsAt, @ticketPricePaise, @availableSeats)`,
      )
      .run(toParams(details));
    return this.findById(Number(lastInsertRowid))!;
  }

  update({ id, ...details }: Event): Event {
    this.db
      .prepare(
        `UPDATE events SET code = @code, name = @name, venue = @venue, category = @category,
           starts_at = @startsAt, ticket_price_paise = @ticketPricePaise, available_seats = @availableSeats
         WHERE id = @id`,
      )
      .run({ id, ...toParams(details) });
    return this.findById(id)!;
  }

  softDelete(id: number, deletedAt: string): void {
    this.db.prepare('UPDATE events SET deleted_at = ? WHERE id = ?').run(deletedAt, id);
  }
}
