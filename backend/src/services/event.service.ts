import type { Event, EventDetails, EventFilters } from '../domain/event';
import { ConflictError, NotFoundError } from '../domain/errors';
import type { EventRepository } from '../repositories/event.repository';

export class EventService {
  constructor(
    private readonly events: EventRepository,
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

  delete(id: number): void {
    this.get(id);
    this.events.softDelete(id, this.clock().toISOString());
  }

  private assertCodeIsFree(code: string, ownerId?: number): void {
    const existing = this.events.findByCode(code);
    if (existing && existing.id !== ownerId) {
      throw new ConflictError(`An event with code ${existing.code} already exists`);
    }
  }
}
