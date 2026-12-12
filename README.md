# Stubbed — Event Ticket Booking System

A full-stack app for browsing events and booking tickets. Users register, search, book and cancel.
Admins add, edit and delete events and add seats.

**Stack:** Node.js, TypeScript, Express, SQLite (file based) · JWT auth · React, Tailwind CSS, HTML5, CSS3 · Vitest, Supertest, Testing Library

## Run it locally

Requires **Node.js 22.22.2 or newer**.

```bash
# Terminal 1: API on http://localhost:4000
cd backend
npm install
cp .env.example .env     # optional; sensible development defaults exist
npm run seed             # creates the admin account and demo events
npm run dev

# Terminal 2: web app on http://localhost:5173
cd frontend
npm install
npm run dev
```

On Windows Command Prompt use `copy` instead of `cp`.

| Account | How to get it |
| --- | --- |
| Admin | `admin@example.com` / `Admin@12345` (development default, set by `.env`) |
| User | Register from the app |

The database is created at `backend/data/tickets.db`. Delete that folder to start over.

**Single-process mode:** `npm run build` in `frontend/`, then `npm start` in `backend/` serves both on port 4000.
With `NODE_ENV=production`, `JWT_SECRET` and `ADMIN_PASSWORD` are mandatory.

## Tests

```bash
cd backend  && npm test && npm run typecheck
cd frontend && npm test && npm run build
```

Results and coverage: [docs/test-report.md](docs/test-report.md).

## API

All routes except register and login need `Authorization: Bearer <token>`. Errors look like `{ "error": "message" }`.

| Method | Path | Who | Notes |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | anyone | `name`, `email`, `password` (8+ characters) |
| POST | `/api/auth/login` | anyone | `email`, `password` |
| GET | `/api/events` | user | upcoming events, soonest first |
| GET | `/api/events/search` | user | `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| POST | `/api/events` | admin | create |
| PUT | `/api/events/:id` | admin | partial update |
| DELETE | `/api/events/:id` | admin | delete |
| POST | `/api/events/:id/book` | user | `{ "tickets": 2 }` |
| POST | `/api/events/:id/add-seats` | admin | `{ "seats": 50 }` |
| GET | `/api/bookings/me` | user | own bookings |
| POST | `/api/bookings/:id/cancel` | owner | cancel |

Event fields: `id`, `code`, `name`, `venue`, `category` (concert, conference, sports, theatre, other),
`startsAt` (ISO 8601 with timezone), `ticketPrice` (rupees), `availableSeats`.

## Design

```
backend/src
  routes/        HTTP input and output, request validation (zod)
  services/      business rules
  repositories/  all SQL
  domain/        types, errors, small pure functions
  http/          auth, error and validation helpers
  app.ts         composition root (database and clock are injected)
frontend/src
  pages/ components/ auth/ api/ lib/
```

Decisions worth knowing:

- **No overselling:** the seat check, seat deduction and booking insert run in one database transaction, and the table forbids negative seats.
- **Money** is stored as integer paise, so totals have no floating point drift. A booking keeps the price paid.
- **Event codes** are unique ignoring case, enforced in the service and by a database index.
- **Time** is stored in UTC and shown in the viewer's local zone. An event is closed from its exact start instant.
- **Admins** are created by the operator. Public registration always creates a normal user.

Where the brief left room, I chose:

- Deleting an upcoming event with confirmed bookings is refused, so ticket holders never lose a booking silently. Admins cannot cancel other people's bookings (the brief reserves that for the owner), so such an event stays until they cancel or it takes place.
- Deleted events are hidden but kept, so booking history survives. Their codes can be reused.
- Search covers past and upcoming events. The events page hides past ones unless "Include past events" is ticked.
- The edit form does not change seat counts; "Add seats" does, so a stale form cannot overwrite seats booked meanwhile.
- Admins may create events dated in the past; they cannot be booked.

Known limits: no login rate limiting, no pagination, and the token is kept in `localStorage`.

## Screenshots

| Log in | Upcoming events |
| --- | --- |
| ![Log in](docs/screenshots/01-login.png) | ![Events](docs/screenshots/02-events.png) |

| Book tickets | Search: sold out and started events |
| --- | --- |
| ![Booking dialog](docs/screenshots/03-book-tickets.png) | ![Search](docs/screenshots/04-search-sold-out.png) |

| My bookings | Manage events (admin) |
| --- | --- |
| ![My bookings](docs/screenshots/05-my-bookings.png) | ![Admin](docs/screenshots/06-admin.png) |

| Duplicate event code | Mobile |
| --- | --- |
| ![Duplicate code error](docs/screenshots/07-admin-duplicate-code.png) | ![Mobile](docs/screenshots/08-mobile.png) |

## My AI Usage

**Tools:** Claude (Anthropic), model Claude Sonnet 5.5, in an agentic session that could write and run code.

**How I used it:** I gave Claude the assessment brief and asked it to build the project. Claude

- chose the structure and the design decisions listed above,
- wrote the tests first, then the backend and frontend code,
- ran the tests and a browser walkthrough, and took the screenshots,
- used a second AI agent to review the result, then fixed what it found,
- wrote this README apart from my reflection below.

The commits were made by Claude during that session, which is why they are close together in time.
Each one carries an AI co-author trailer. The full chat history is linked in [prompts/claude-session.md](prompts/claude-session.md).

**My reflection:** I gave Claude the assessment brief, and it wrote the backend, frontend, tests and documentation, and made the commits. I then ran the app on my own laptop and tested it myself: registering, logging in, searching events, booking and cancelling tickets, and, as an admin, adding, editing, adding seats to and deleting events. I also checked that a duplicate event code is rejected. I learned that AI-written code still has to be run and verified by hand, and that I need to understand it well enough to explain it in the interview.
