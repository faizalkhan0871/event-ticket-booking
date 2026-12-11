import { NotFoundError } from '../domain/errors';

/** Route ids are positive integers; anything else cannot name a record. */
export function parseId(raw: unknown): number {
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id < 1) throw new NotFoundError('Resource not found');
  return id;
}
