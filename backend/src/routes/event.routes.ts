import { Router } from 'express';
import { requireAdmin } from '../http/auth.middleware';
import { parseId } from '../http/params';
import { validate } from '../http/validate';
import type { BookingService } from '../services/booking.service';
import type { EventService } from '../services/event.service';
import {
  addSeatsSchema,
  bookingSchema,
  eventSchema,
  eventUpdateSchema,
  searchSchema,
} from './event.schemas';

export function eventRoutes(events: EventService, bookings: BookingService): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(events.listUpcoming());
  });
  router.get('/search', (req, res) => {
    res.json(events.search(validate(searchSchema, req.query)));
  });
  router.post('/', requireAdmin, (req, res) => {
    res.status(201).json(events.create(validate(eventSchema, req.body)));
  });
  router.put('/:id', requireAdmin, (req, res) => {
    res.json(events.update(parseId(req.params.id), validate(eventUpdateSchema, req.body)));
  });
  router.delete('/:id', requireAdmin, (req, res) => {
    events.delete(parseId(req.params.id));
    res.status(204).end();
  });

  router.post('/:id/book', (req, res) => {
    const { tickets } = validate(bookingSchema, req.body);
    res.status(201).json(bookings.book(req.user!.id, parseId(req.params.id), tickets));
  });
  router.post('/:id/add-seats', requireAdmin, (req, res) => {
    const { seats } = validate(addSeatsSchema, req.body);
    res.json(events.addSeats(parseId(req.params.id), seats));
  });

  return router;
}
