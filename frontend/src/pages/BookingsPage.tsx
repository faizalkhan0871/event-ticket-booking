import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { ActionDialog } from '../components/ActionDialog';
import { ErrorNotice, SuccessNotice } from '../components/Notice';
import { formatDateTime, formatMoney, plural } from '../lib/format';
import { useResource } from '../lib/useResource';
import type { Booking } from '../types';

export function BookingsPage() {
  const { request } = useAuth();
  const { data: bookings, error, reload } = useResource<Booking[]>('/bookings/me');
  const [selected, setSelected] = useState<Booking>();
  const [message, setMessage] = useState('');

  async function cancel(booking: Booking) {
    await request(`/bookings/${booking.id}/cancel`, { method: 'POST' });
    setSelected(undefined);
    setMessage(`Booking cancelled. ${plural(booking.tickets, 'seat')} released.`);
    reload();
  }

  return (
    <div className="grid gap-6">
      <h1 className="text-4xl sm:text-5xl">My bookings</h1>
      <SuccessNotice message={message} />
      <ErrorNotice message={error} />
      {!bookings && !error && <p>Loading bookings…</p>}
      {bookings?.length === 0 && (
        <div className="panel text-center">
          <p className="mb-4">You have not booked anything yet.</p>
          <Link to="/" className="btn inline-block">
            Browse events
          </Link>
        </div>
      )}

      <div className="grid gap-4">
        {bookings?.map((booking) => (
          <article key={booking.id} className="panel flex flex-wrap items-center gap-x-8 gap-y-3">
            <div className="min-w-56 flex-1">
              <h2 className="text-xl">{booking.event.name}</h2>
              <p className="text-ink-soft">
                {booking.event.venue}, {formatDateTime(booking.event.startsAt)}
              </p>
              <p className="text-sm text-ink-soft">Booked on {formatDateTime(booking.bookedAt)}</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold">{formatMoney(booking.totalPrice)}</p>
              <p className="text-sm text-ink-soft">{plural(booking.tickets, 'ticket')}</p>
            </div>
            <div className="flex min-w-48 items-center justify-between gap-3">
              <span className={`chip ${booking.status === 'confirmed' ? 'cat-sports' : 'cat-concert'}`}>
                {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
              </span>
              {booking.cancellable && (
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => {
                    setMessage('');
                    setSelected(booking);
                  }}
                >
                  Cancel booking
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      {selected && (
        <ActionDialog
          title="Cancel this booking?"
          actionLabel="Yes, cancel it"
          danger
          onClose={() => setSelected(undefined)}
          onSubmit={() => cancel(selected)}
        >
          <p>
            {plural(selected.tickets, 'ticket')} for {selected.event.name} will be released. This cannot be undone.
          </p>
        </ActionDialog>
      )}
    </div>
  );
}
