import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { BookingsPage } from '../src/pages/BookingsPage';
import { booking, fakeApi, signInAs } from './fake-api';
import { withAuth } from './with-auth';

const show = () => {
  signInAs('user');
  render(withAuth(<BookingsPage />));
};

describe('My bookings', () => {
  it('offers Cancel only on bookings that can still be cancelled', async () => {
    fakeApi({
      'GET /api/bookings/me': () => ({
        body: [
          booking({ id: 1 }),
          booking({ id: 2, status: 'cancelled', cancellable: false }),
          booking({ id: 3, cancellable: false }),
        ],
      }),
    });
    show();

    expect(await screen.findAllByRole('article')).toHaveLength(3);
    expect(screen.getAllByRole('button', { name: 'Cancel booking' })).toHaveLength(1);
  });

  it('cancels after confirmation', async () => {
    let current = booking();
    const calls = fakeApi({
      'GET /api/bookings/me': () => ({ body: [current] }),
      'POST /api/bookings/7/cancel': () => {
        current = booking({ status: 'cancelled', cancellable: false });
        return { body: current };
      },
    });
    show();

    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    expect(calls.some((c) => c.key.startsWith('POST'))).toBe(false);
    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel it' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Booking cancelled');
    expect(await screen.findByText('Cancelled')).toBeInTheDocument();
  });

  it('invites the user to browse when there are no bookings', async () => {
    fakeApi({ 'GET /api/bookings/me': () => ({ body: [] }) });
    show();

    expect(await screen.findByRole('link', { name: 'Browse events' })).toBeInTheDocument();
  });
});
