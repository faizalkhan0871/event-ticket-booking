import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { event, fakeApi, signInAs } from './fake-api';

const open = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

const session = { token: 't', user: { id: 1, name: 'Asha', email: 'a@x.com', role: 'user' } };

describe('signing in', () => {
  it('sends visitors without a session to the login form', () => {
    open('/bookings');

    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });

  it('logs in and shows upcoming events', async () => {
    const calls = fakeApi({
      'POST /api/auth/login': () => ({ body: session }),
      'GET /api/events': () => ({ body: [event()] }),
    });
    open('/login');

    await userEvent.type(screen.getByLabelText('Email'), 'a@x.com');
    await userEvent.type(screen.getByLabelText('Password'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(calls[0].body).toEqual({ email: 'a@x.com', password: 'password123' });
  });

  it('shows the server message when registration fails', async () => {
    fakeApi({
      'POST /api/auth/register': () => ({ status: 409, body: { error: 'This email is already registered' } }),
    });
    open('/register');

    await userEvent.type(screen.getByLabelText('Name'), 'Asha');
    await userEvent.type(screen.getByLabelText('Email'), 'a@x.com');
    await userEvent.type(screen.getByLabelText('Password'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('already registered');
  });

  it('logs out when the server rejects the token', async () => {
    signInAs('user');
    fakeApi({ 'GET /api/events': () => ({ status: 401, body: { error: 'expired' } }) });
    open('/');

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });

  it('hides the admin area from normal users', async () => {
    signInAs('user');
    fakeApi({ 'GET /api/events': () => ({ body: [] }) });
    open('/admin');

    expect(await screen.findByRole('heading', { name: "What's on" })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Manage events' })).not.toBeInTheDocument();
  });
});
