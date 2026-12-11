import { useState, type FormEvent } from 'react';
import { useAuth } from '../auth/AuthContext';
import { formatDateTime, formatMoney, plural } from '../lib/format';
import type { Event } from '../types';
import { Field } from './Field';
import { Modal } from './Modal';
import { ErrorNotice } from './Notice';

interface Props {
  event: Event;
  onClose: () => void;
  onBooked: (message: string) => void;
  /** Called when the server refuses, so seat counts can be refreshed. */
  onRejected: () => void;
}

export function BookDialog({ event, onClose, onBooked, onRejected }: Props) {
  const { request } = useAuth();
  const [value, setValue] = useState('1');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const tickets = Number(value);
  const valid = Number.isInteger(tickets) && tickets >= 1 && tickets <= event.availableSeats;

  async function submit(submitted: FormEvent) {
    submitted.preventDefault();
    setBusy(true);
    setError('');
    try {
      await request(`/events/${event.id}/book`, { method: 'POST', body: { tickets } });
      onBooked(`Booked ${plural(tickets, 'ticket')} for ${event.name}.`);
    } catch (cause) {
      setError((cause as Error).message);
      setBusy(false);
      onRejected();
    }
  }

  return (
    <Modal title={event.name} onClose={onClose}>
      <form onSubmit={submit} className="mt-4 grid gap-4" noValidate>
        <p className="text-ink-soft">
          {event.venue}, {formatDateTime(event.startsAt)}
        </p>
        <Field
          label="Number of tickets"
          type="number"
          inputMode="numeric"
          min={1}
          max={event.availableSeats}
          step={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoFocus
        />
        {!valid && (
          <p className="text-sm text-rani-deep">Enter a whole number from 1 to {event.availableSeats}.</p>
        )}
        <p className="flex items-baseline justify-between border-t-2 border-dashed border-line pt-4">
          <span>Total</span>
          <strong className="font-display text-3xl">{formatMoney(valid ? tickets * event.ticketPrice : 0)}</strong>
        </p>
        <ErrorNotice message={error} />
        <button type="submit" className="btn" disabled={!valid || busy}>
          Confirm booking
        </button>
      </form>
    </Modal>
  );
}
