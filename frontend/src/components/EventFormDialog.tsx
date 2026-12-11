import { toLocalInput } from '../lib/format';
import { CATEGORIES, type Event, type EventDetails } from '../types';
import { ActionDialog } from './ActionDialog';
import { Field, SelectField } from './Field';

interface Props {
  /** Present when editing, absent when adding. */
  event?: Event;
  onClose: () => void;
  onSave: (details: Partial<EventDetails>) => Promise<void>;
}

function readForm(form: FormData, previous?: Event): Partial<EventDetails> {
  const text = (key: string) => String(form.get(key) ?? '');
  const entered = text('startsAt');
  return {
    code: text('code'),
    name: text('name'),
    venue: text('venue'),
    category: text('category') as EventDetails['category'],
    // Keep the exact stored instant when the date field was not touched.
    startsAt:
      previous && entered === toLocalInput(previous.startsAt)
        ? previous.startsAt
        : new Date(entered).toISOString(),
    ticketPrice: Number(text('ticketPrice')),
    // Seats are only set at creation; later changes go through "Add seats",
    // so an old form can never overwrite seats booked in the meantime.
    ...(!previous && { availableSeats: Number(text('availableSeats')) }),
  };
}

export function EventFormDialog({ event, onClose, onSave }: Props) {
  return (
    <ActionDialog
      title={event ? 'Edit event' : 'Add event'}
      actionLabel="Save event"
      onClose={onClose}
      onSubmit={(form) => onSave(readForm(form, event))}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Event code" name="code" required maxLength={30} defaultValue={event?.code} />
        <SelectField label="Category" name="category" defaultValue={event?.category ?? 'concert'}>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category[0].toUpperCase() + category.slice(1)}
            </option>
          ))}
        </SelectField>
      </div>
      <Field label="Name" name="name" required maxLength={120} defaultValue={event?.name} />
      <Field label="Venue" name="venue" required maxLength={120} defaultValue={event?.venue} />
      <Field
        label="Date and time"
        name="startsAt"
        type="datetime-local"
        required
        defaultValue={event && toLocalInput(event.startsAt)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Ticket price" name="ticketPrice" type="number" min={0} step="0.01" required defaultValue={event?.ticketPrice} />
        {!event && <Field label="Seats available" name="availableSeats" type="number" min={0} step={1} required />}
      </div>
    </ActionDialog>
  );
}
