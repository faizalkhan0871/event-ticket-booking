import type { Db } from '../db/database';
import type { BookingWithEvent } from '../domain/booking';
import { ConflictError, ForbiddenError, NotFoundError } from '../domain/errors';
import { hasStarted } from '../domain/event';
import { toPaise, toRupees } from '../domain/money';
import type { BookingRepository } from '../repositories/booking.repository';
import type { EventRepository } from '../repositories/event.repository';

export interface BookingView extends BookingWithEvent {
  /** Decided by the server so every client applies the same rule. */
  cancellable: boolean;
}

export class BookingService {
  constructor(
    private readonly db: Db,
    private readonly bookings: BookingRepository,
    private readonly events: EventRepository,
    private readonly clock: () => Date,
  ) {}

  book(userId: number, eventId: number, tickets: number): BookingView {
    // Seat check, seat deduction and booking record succeed or fail together.
    return this.db.transaction(() => {
      const event = this.events.findById(eventId);
      const now = this.clock();
      if (!event) throw new NotFoundError('Event not found');
      if (hasStarted(event, now)) throw new ConflictError('This event has already started');
      if (event.availableSeats === 0) throw new ConflictError('This event is sold out');
      if (tickets > event.availableSeats) {
        throw new ConflictError(`Only ${event.availableSeats} seats are available`);
      }

      this.events.changeSeats(eventId, -tickets);
      const booking = this.bookings.create({
        userId,
        eventId,
        tickets,
        totalPrice: toRupees(toPaise(event.ticketPrice) * tickets),
        bookedAt: now.toISOString(),
        status: 'confirmed',
      });
      return this.toView(booking);
    })();
  }

  listForUser(userId: number): BookingView[] {
    return this.bookings.findByUser(userId).map((booking) => this.toView(booking));
  }

  cancel(userId: number, bookingId: number): BookingView {
    return this.db.transaction(() => {
      const booking = this.bookings.findById(bookingId);
      if (!booking) throw new NotFoundError('Booking not found');
      if (booking.userId !== userId) throw new ForbiddenError('You can only cancel your own bookings');
      if (booking.status === 'cancelled') throw new ConflictError('This booking is already cancelled');
      if (hasStarted(booking.event, this.clock())) {
        throw new ConflictError('The event has already started, so this booking cannot be cancelled');
      }

      this.bookings.setStatus(bookingId, 'cancelled');
      this.events.changeSeats(booking.eventId, booking.tickets);
      return this.toView({ ...booking, status: 'cancelled' });
    })();
  }

  private toView(booking: BookingWithEvent): BookingView {
    const cancellable = booking.status === 'confirmed' && !hasStarted(booking.event, this.clock());
    return { ...booking, cancellable };
  }
}
