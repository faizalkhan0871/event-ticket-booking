import { z } from 'zod';
import { CATEGORIES } from '../domain/event';

const text = (label: string, max = 120) =>
  z.string().trim().min(1, `${label} is required`).max(max);

const price = z
  .number()
  .min(0, 'Price cannot be negative')
  .max(10_000_000)
  .refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, 'Use at most two decimals');

export const eventSchema = z.object({
  code: text('Event code', 30).toUpperCase(),
  name: text('Name'),
  venue: text('Venue'),
  category: z.enum(CATEGORIES),
  startsAt: z.iso
    .datetime({ offset: true, error: 'Use an ISO date-time with a timezone' })
    .transform((value) => new Date(value).toISOString()),
  ticketPrice: price,
  availableSeats: z.number().int().min(0).max(1_000_000),
});

export const eventUpdateSchema = eventSchema
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Provide at least one field to update');
