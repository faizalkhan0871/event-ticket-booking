import { dayOfMonth, formatDateTime, formatMoney, monthAndWeekday, plural } from '../lib/format';
import type { Event } from '../types';

interface Props {
  event: Event;
  now: number;
  onBook: (event: Event) => void;
}

/** The signature element: each event is a ticket with a tear-off date stub. */
export function EventTicket({ event, now, onBook }: Props) {
  const started = new Date(event.startsAt).getTime() <= now;
  const soldOut = event.availableSeats === 0;
  const scarce = !soldOut && event.availableSeats <= 10;

  return (
    <article className={`ticket cat-${event.category} ${started || soldOut ? 'ticket-closed' : ''}`}>
      <div className="stub">
        <span className="font-display text-4xl leading-none font-extrabold">{dayOfMonth(event.startsAt)}</span>
        <span className="text-sm font-semibold">{monthAndWeekday(event.startsAt)}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="text-xl break-words">{event.name}</h3>
          <p className="text-ink-soft">{event.venue}</p>
          <p className="text-sm text-ink-soft">
            <time dateTime={event.startsAt}>{formatDateTime(event.startsAt)}</time>
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <span className="chip capitalize">{event.category}</span>
            <span className="text-ink-soft">{event.code}</span>
          </p>
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-display text-2xl font-bold">{formatMoney(event.ticketPrice)}</p>
            <p className={`text-sm font-medium ${scarce ? 'text-rani-deep' : 'text-ink-soft'}`}>
              {soldOut ? 'No seats left' : `${plural(event.availableSeats, 'seat')} left`}
            </p>
          </div>
          <button type="button" className="btn" disabled={started || soldOut} onClick={() => onBook(event)}>
            {started ? 'Started' : soldOut ? 'Sold out' : 'Book'}
          </button>
        </div>
      </div>
    </article>
  );
}
