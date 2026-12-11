import { hasStarted, type Event, type EventDetails, type EventFilters } from '../domain/event';
import { ConflictError, NotFoundError } from '../domain/errors';
import type { BookingRepository } from '../repositories/booking.repository';
import type { EventRepository } from '../repositories/event.repository';

export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly clock: () => Date,
  ) {}

  listUpcoming(): Event[] {
    return this.events.findStartingAfter(this.clock().toISOString());
  }

  search(filters: EventFilters): Event[] {
    return this.events.search(filters);
  }

  get(id: number): Event {
    const event = this.events.findById(id);
    if (!event) throw new NotFoundError('Event not found');
    return event;
  }

  create(details: EventDetails): Event {
    this.assertCodeIsFree(details.code);
    return this.events.create(details);
  }

  update(id: number, changes: Partial<EventDetails>): Event {
    const current = this.get(id);
    if (changes.code) this.assertCodeIsFree(changes.code, id);
    return this.events.update({ ...current, ...changes });
  }

  addSeats(id: number, seats: number): Event {
    this.get(id);
    this.events.changeSeats(id, seats);
    return this.get(id);
  }

  /** Ticket holders of an upcoming event must not lose it silently. */
  delete(id: number): void {
    const event = this.get(id);
    if (!hasStarted(event, this.clock()) && this.bookings.hasConfirmedForEvent(id)) {
      throw new ConflictError('This event has confirmed bookings and cannot be deleted before it takes place');
    }
    this.events.softDelete(id, this.clock().toISOString());
  }

  private assertCodeIsFree(code: string, ownerId?: number): void {
    const existing = this.events.findByCode(code);
    if (existing && existing.id !== ownerId) {
      throw new ConflictError(`An event with code ${existing.code} already exists`);
    }
  }
}
