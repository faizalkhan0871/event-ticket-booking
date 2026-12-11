import { Router } from 'express';
import { parseId } from '../http/params';
import type { BookingService } from '../services/booking.service';

export function bookingRoutes(bookings: BookingService): Router {
  const router = Router();
  router.get('/me', (req, res) => {
    res.json(bookings.listForUser(req.user!.id));
  });
  router.post('/:id/cancel', (req, res) => {
    res.json(bookings.cancel(req.user!.id, parseId(req.params.id)));
  });
  return router;
}
