import cors from 'cors';
import express from 'express';
import type { Db } from './db/database';
import { requireAuth } from './http/auth.middleware';
import { errorHandler } from './http/error.middleware';
import { BookingRepository } from './repositories/booking.repository';
import { EventRepository } from './repositories/event.repository';
import { UserRepository } from './repositories/user.repository';
import { authRoutes } from './routes/auth.routes';
import { bookingRoutes } from './routes/booking.routes';
import { eventRoutes } from './routes/event.routes';
import { AuthService } from './services/auth.service';
import { BookingService } from './services/booking.service';
import { EventService } from './services/event.service';

export interface AppDependencies {
  db: Db;
  jwtSecret: string;
  /** Injected so tests can control "now". */
  clock?: () => Date;
}

/** Composition root: builds the object graph and wires the routes. */
export function createApp({ db, jwtSecret, clock = () => new Date() }: AppDependencies) {
  const auth = new AuthService(new UserRepository(db), jwtSecret);
  const eventRepository = new EventRepository(db);
  const bookingRepository = new BookingRepository(db);
  const events = new EventService(eventRepository, bookingRepository, clock);
  const bookings = new BookingService(db, bookingRepository, eventRepository, clock);

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '10kb' }));
  app.use('/api/auth', authRoutes(auth));
  app.use('/api/events', requireAuth(auth), eventRoutes(events, bookings));
  app.use('/api/bookings', requireAuth(auth), bookingRoutes(bookings));
  app.use(errorHandler);
  return app;
}
