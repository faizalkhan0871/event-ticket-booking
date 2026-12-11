import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { EventsPage } from '../src/pages/EventsPage';
import { event, fakeApi, signInAs } from './fake-api';
import { withAuth } from './with-auth';

const show = () => {
  signInAs('user');
  render(withAuth(<EventsPage />));
};

const ticketFor = async (name: string) =>
  (await screen.findByRole('heading', { name })).closest('article')!;

describe('events dashboard', () => {
  it('disables booking for sold out and started events', async () => {
    fakeApi({
      'GET /api/events': () => ({
        body: [
          event({ id: 1, name: 'Open', availableSeats: 3 }),
          event({ id: 2, name: 'Full', availableSeats: 0 }),
          event({ id: 3, name: 'Gone', startsAt: '2000-01-01T00:00:00.000Z' }),
        ],
      }),
    });
    show();

    expect(within(await ticketFor('Open')).getByRole('button', { name: 'Book' })).toBeEnabled();
    expect(within(await ticketFor('Full')).getByRole('button', { name: 'Sold out' })).toBeDisabled();
    expect(within(await ticketFor('Gone')).getByRole('button', { name: 'Started' })).toBeDisabled();
  });

  it('books the chosen number of tickets and refreshes the seats', async () => {
    let seats = 10;
    const calls = fakeApi({
      'GET /api/events': () => ({ body: [event({ availableSeats: seats })] }),
      'POST /api/events/1/book': () => {
        seats = 7;
        return { status: 201, body: {} };
      },
    });
    show();

    await userEvent.click(await screen.findByRole('button', { name: 'Book' }));
    const input = screen.getByLabelText('Number of tickets');
    await userEvent.clear(input);
    await userEvent.type(input, '3');
    expect(screen.getByText('₹1,500')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Booked 3 tickets for Rock Night');
    expect(await screen.findByText('7 seats left')).toBeInTheDocument();
    expect(calls.find((c) => c.key === 'POST /api/events/1/book')!.body).toEqual({ tickets: 3 });
  });

  it.each(['0', '11', '1.5'])('will not submit %s tickets when 10 are left', async (value) => {
    fakeApi({ 'GET /api/events': () => ({ body: [event()] }) });
    show();

    await userEvent.click(await screen.findByRole('button', { name: 'Book' }));
    const input = screen.getByLabelText('Number of tickets');
    await userEvent.clear(input);
    await userEvent.type(input, value);

    expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeDisabled();
  });

  it('searches with only the filters that were filled in', async () => {
    const calls = fakeApi({
      'GET /api/events': () => ({ body: [event()] }),
      'GET /api/events/search': () => ({ body: [] }),
    });
    show();
    await screen.findByRole('heading', { name: 'Rock Night' });

    await userEvent.type(screen.getByLabelText('Event name'), 'jazz');
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'concert');
    await userEvent.type(screen.getByLabelText('Max price'), '900');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText(/No events match/)).toBeInTheDocument();
    expect(Object.fromEntries(calls.at(-1)!.url.searchParams)).toEqual({
      name: 'jazz',
      category: 'concert',
      maxPrice: '900',
    });
  });

  const pastAndFuture = () => ({
    body: [event({ id: 1, name: 'Future' }), event({ id: 2, name: 'Old', startsAt: '2000-01-01T00:00:00.000Z' })],
  });

  it('keeps past events out of search results unless asked for', async () => {
    fakeApi({ 'GET /api/events': () => ({ body: [] }), 'GET /api/events/search': pastAndFuture });
    show();

    await userEvent.type(screen.getByLabelText('Event name'), 'u');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await screen.findByRole('heading', { name: 'Future' });
    expect(screen.queryByRole('heading', { name: 'Old' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('Include past events'));
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(await screen.findByRole('heading', { name: 'Old' })).toBeInTheDocument();
  });

  it('updates the open booking dialog when seats run out underneath it', async () => {
    let seats = 8;
    fakeApi({
      'GET /api/events': () => ({ body: [event({ availableSeats: seats })] }),
      'POST /api/events/1/book': () => {
        seats = 2;
        return { status: 409, body: { error: 'Only 2 seats are available' } };
      },
    });
    show();

    await userEvent.click(await screen.findByRole('button', { name: 'Book' }));
    const input = screen.getByLabelText('Number of tickets');
    await userEvent.clear(input);
    await userEvent.type(input, '5');
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByText('Enter a whole number from 1 to 2.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeDisabled();
  });

  it('does not leave old results under a failed search', async () => {
    fakeApi({
      'GET /api/events': () => ({ body: [event()] }),
      'GET /api/events/search': () => ({ status: 400, body: { error: 'minPrice cannot be greater than maxPrice' } }),
    });
    show();
    await screen.findByRole('heading', { name: 'Rock Night' });

    await userEvent.type(screen.getByLabelText('Min price'), '900');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Rock Night' })).not.toBeInTheDocument();
  });
});
