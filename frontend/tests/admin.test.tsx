import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AdminPage } from '../src/pages/AdminPage';
import { event, fakeApi, signInAs } from './fake-api';
import { withAuth } from './with-auth';

const show = () => {
  signInAs('admin');
  render(withAuth(<AdminPage />));
};

const type = async (label: string, value: string) => {
  const input = screen.getByLabelText(label);
  await userEvent.clear(input);
  await userEvent.type(input, value);
};

const list = () => ({ body: [event()] });

describe('Manage events', () => {
  it('adds an event with numbers and an ISO date', async () => {
    const calls = fakeApi({
      'GET /api/events/search': list,
      'POST /api/events': () => ({ status: 201, body: event({ id: 2 }) }),
    });
    show();

    await userEvent.click(await screen.findByRole('button', { name: 'Add event' }));
    await type('Event code', 'JAZZ-01');
    await type('Name', 'Jazz Evening');
    await type('Venue', 'Hall 2');
    await type('Date and time', '2099-05-01T19:30');
    await type('Ticket price', '250');
    await type('Seats available', '40');
    await userEvent.click(screen.getByRole('button', { name: 'Save event' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Event added');
    expect(calls.find((c) => c.key === 'POST /api/events')!.body).toEqual({
      code: 'JAZZ-01',
      name: 'Jazz Evening',
      venue: 'Hall 2',
      category: 'concert',
      startsAt: new Date('2099-05-01T19:30').toISOString(),
      ticketPrice: 250,
      availableSeats: 40,
    });
  });

  it('updates details without overwriting the seat count', async () => {
    const calls = fakeApi({
      'GET /api/events/search': list,
      'PUT /api/events/1': () => ({ body: event() }),
    });
    show();

    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    expect(screen.queryByLabelText('Seats available')).not.toBeInTheDocument();
    await type('Name', 'Rock Night II');
    await userEvent.click(screen.getByRole('button', { name: 'Save event' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Event updated');
    const body = calls.find((c) => c.key === 'PUT /api/events/1')!.body;
    expect(body).toMatchObject({ name: 'Rock Night II', startsAt: event().startsAt });
    expect(body).not.toHaveProperty('availableSeats');
  });

  it('shows the duplicate code error inside the form', async () => {
    fakeApi({
      'GET /api/events/search': list,
      'PUT /api/events/1': () => ({ status: 409, body: { error: 'An event with code X already exists' } }),
    });
    show();

    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save event' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('already exists');
  });

  it('adds seats', async () => {
    const calls = fakeApi({
      'GET /api/events/search': list,
      'POST /api/events/1/add-seats': () => ({ body: event({ availableSeats: 60 }) }),
    });
    show();

    await userEvent.click(await screen.findByRole('button', { name: 'Add seats' }));
    await type('Seats to add', '50');
    await userEvent.click(screen.getByRole('button', { name: 'Add to event' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Added 50 seats');
    expect(calls.find((c) => c.key.endsWith('add-seats'))!.body).toEqual({ seats: 50 });
  });

  it('deletes only after confirmation', async () => {
    const calls = fakeApi({
      'GET /api/events/search': list,
      'DELETE /api/events/1': () => ({ status: 204 }),
    });
    show();

    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }));
    expect(calls.some((c) => c.key.startsWith('DELETE'))).toBe(false);
    await userEvent.click(screen.getByRole('button', { name: 'Delete event' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Event deleted');
  });
});
