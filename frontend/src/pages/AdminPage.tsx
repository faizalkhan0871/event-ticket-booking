import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { ActionDialog } from '../components/ActionDialog';
import { EventFormDialog } from '../components/EventFormDialog';
import { Field } from '../components/Field';
import { ErrorNotice, SuccessNotice } from '../components/Notice';
import { formatDateTime, formatMoney, plural } from '../lib/format';
import { useResource } from '../lib/useResource';
import type { Event, EventDetails } from '../types';

type Dialog = { type: 'create' } | { type: 'edit' | 'seats' | 'delete'; event: Event };

export function AdminPage() {
  const { request } = useAuth();
  // Search without filters returns past events too, so they stay manageable.
  const { data: events, error, reload } = useResource<Event[]>('/events/search');
  const [dialog, setDialog] = useState<Dialog>();
  const [message, setMessage] = useState('');
  const close = () => setDialog(undefined);

  /** Runs a change, then reports it. Errors propagate to the open dialog. */
  async function apply(path: string, method: string, body: unknown, success: string) {
    await request(path, { method, body });
    close();
    setMessage(success);
    reload();
  }

  const open = (next: Dialog) => {
    setMessage('');
    setDialog(next);
  };

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl sm:text-5xl">Manage events</h1>
        <button type="button" className="btn" onClick={() => open({ type: 'create' })}>
          Add event
        </button>
      </div>
      <SuccessNotice message={message} />
      <ErrorNotice message={error} />
      {!events && !error && <p>Loading events…</p>}
      {events?.length === 0 && <p className="panel">No events yet. Add the first one.</p>}

      <ul className="grid gap-3">
        {events?.map((event) => (
          <li key={event.id} className="panel flex flex-wrap items-center gap-4">
            <div className="min-w-60 flex-1">
              <h2 className="text-lg">{event.name}</h2>
              <p className="text-sm text-ink-soft">
                {event.code}, {event.venue}
              </p>
              <p className="text-sm text-ink-soft">
                {formatDateTime(event.startsAt)}
                {new Date(event.startsAt).getTime() <= Date.now() && ' (past)'}
              </p>
            </div>
            <p className="text-sm font-semibold">
              {formatMoney(event.ticketPrice)}
              <br />
              {plural(event.availableSeats, 'seat')} left
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-quiet" onClick={() => open({ type: 'edit', event })}>
                Edit
              </button>
              <button type="button" className="btn-quiet" onClick={() => open({ type: 'seats', event })}>
                Add seats
              </button>
              <button type="button" className="btn-danger" onClick={() => open({ type: 'delete', event })}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {dialog?.type === 'create' && (
        <EventFormDialog
          onClose={close}
          onSave={(details: Partial<EventDetails>) => apply('/events', 'POST', details, 'Event added.')}
        />
      )}
      {dialog?.type === 'edit' && (
        <EventFormDialog
          event={dialog.event}
          onClose={close}
          onSave={(details) => apply(`/events/${dialog.event.id}`, 'PUT', details, 'Event updated.')}
        />
      )}
      {dialog?.type === 'seats' && (
        <ActionDialog
          title={`Add seats to ${dialog.event.name}`}
          actionLabel="Add to event"
          onClose={close}
          onSubmit={(form) => {
            const seats = Number(form.get('seats'));
            return apply(`/events/${dialog.event.id}/add-seats`, 'POST', { seats }, `Added ${plural(seats, 'seat')}.`);
          }}
        >
          <Field label="Seats to add" name="seats" type="number" min={1} step={1} required autoFocus />
        </ActionDialog>
      )}
      {dialog?.type === 'delete' && (
        <ActionDialog
          title="Delete this event?"
          actionLabel="Delete event"
          danger
          onClose={close}
          onSubmit={() => apply(`/events/${dialog.event.id}`, 'DELETE', undefined, 'Event deleted.')}
        >
          <p>{dialog.event.name} will be removed from all listings.</p>
        </ActionDialog>
      )}
    </div>
  );
}
