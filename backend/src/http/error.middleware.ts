import type { ErrorRequestHandler } from 'express';
import { AppError } from '../domain/errors';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  if (error?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Request body is not valid JSON' });
    return;
  }
  console.error(error);
  res.status(500).json({ error: 'Something went wrong' });
};
