import type { EventDetails } from '../domain/event';
import { EventRepository } from '../repositories/event.repository';
import { ensureAdmin, type Registration } from '../services/auth.service';
import type { Db } from './database';

const DAY = 24 * 60 * 60 * 1000;

type DemoEvent = Omit<EventDetails, 'startsAt'> & { inDays: number };

// Dates are relative to "now", so the demo is meaningful whenever it is run.
const DEMO_EVENTS: DemoEvent[] = [
  { code: 'CON-101', name: 'Indie Nights Live', venue: 'Phoenix Arena, Pune', category: 'concert', inDays: 9, ticketPrice: 799, availableSeats: 120 },
  { code: 'CNF-201', name: 'Craft Conf: Clean Code', venue: 'Convention Centre, Ahmedabad', category: 'conference', inDays: 21, ticketPrice: 1499, availableSeats: 200 },
  { code: 'SPT-301', name: 'City Derby Final', venue: 'Narendra Stadium, Ahmedabad', category: 'sports', inDays: 14, ticketPrice: 650, availableSeats: 8 },
  { code: 'THR-401', name: 'The Last Monsoon', venue: 'Prithvi Theatre, Mumbai', category: 'theatre', inDays: 5, ticketPrice: 450, availableSeats: 0 },
  { code: 'CON-102', name: 'Raag at Sunset', venue: 'Lakeside Lawns, Udaipur', category: 'concert', inDays: 34, ticketPrice: 1200, availableSeats: 75 },
  { code: 'OTH-501', name: 'Winter Food Carnival', venue: 'Riverfront, Surat', category: 'other', inDays: 45, ticketPrice: 199, availableSeats: 500 },
  { code: 'THR-402', name: 'Improv Open House', venue: 'Black Box, Bengaluru', category: 'theatre', inDays: -7, ticketPrice: 300, availableSeats: 40 },
];

/** Safe to run repeatedly: existing records are left untouched. */
export function seedDatabase(db: Db, admin: Registration, now = new Date()): void {
  ensureAdmin(db, admin);
  const events = new EventRepository(db);
  for (const { inDays, ...details } of DEMO_EVENTS) {
    if (events.findByCode(details.code)) continue;
    const startsAt = new Date(now.getTime() + inDays * DAY);
    startsAt.setUTCHours(13, 30, 0, 0);
    events.create({ ...details, startsAt: startsAt.toISOString() });
  }
}
