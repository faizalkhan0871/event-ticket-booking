export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface EventDetails {
  code: string;
  name: string;
  venue: string;
  category: Category;
  /** UTC ISO-8601 timestamp. */
  startsAt: string;
  /** In rupees. */
  ticketPrice: number;
  availableSeats: number;
}

export interface Event extends EventDetails {
  id: number;
}

export interface EventFilters {
  name?: string;
  venue?: string;
  category?: Category;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
}

/** An event starts at its exact timestamp; from that instant it is closed. */
export const hasStarted = (event: Pick<Event, 'startsAt'>, now: Date): boolean =>
  new Date(event.startsAt).getTime() <= now.getTime();
