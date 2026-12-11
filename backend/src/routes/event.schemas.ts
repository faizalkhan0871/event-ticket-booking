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

const wholeNumber = (label: string) => {
  const error = `${label} must be a whole number of at least 1`;
  return z.number({ error }).int(error).min(1, error).max(1_000_000);
};

export const bookingSchema = z.object({ tickets: wholeNumber('Tickets') });
export const addSeatsSchema = z.object({ seats: wholeNumber('Seats') });

/** Query strings send "" for untouched form fields; treat that as absent. */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

/** A bare date covers the whole day (UTC): its start for `from`, its end for `to`. */
const boundary = (timeOfDay: string) =>
  z
    .union([z.iso.date(), z.iso.datetime({ offset: true })], { error: 'Use YYYY-MM-DD or an ISO date-time' })
    .transform((value) => new Date(value.length === 10 ? `${value}T${timeOfDay}Z` : value).toISOString());

export const searchSchema = z
  .object({
    name: optional(z.string().trim()),
    venue: optional(z.string().trim()),
    category: optional(z.enum(CATEGORIES)),
    from: optional(boundary('00:00:00.000')),
    to: optional(boundary('23:59:59.999')),
    minPrice: optional(z.coerce.number().min(0)),
    maxPrice: optional(z.coerce.number().min(0)),
  })
  .refine((f) => f.minPrice === undefined || f.maxPrice === undefined || f.minPrice <= f.maxPrice, {
    error: 'minPrice cannot be greater than maxPrice',
  })
  .refine((f) => !f.from || !f.to || f.from <= f.to, { error: '"from" cannot be after "to"' });
