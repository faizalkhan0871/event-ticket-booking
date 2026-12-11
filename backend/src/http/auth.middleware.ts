import type { RequestHandler } from 'express';
import { ForbiddenError, UnauthorizedError } from '../domain/errors';
import type { User } from '../repositories/user.repository';
import type { AuthService } from '../services/auth.service';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export const requireAuth =
  (auth: AuthService): RequestHandler =>
  (req, _res, next) => {
    const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedError();
    req.user = auth.authenticate(token);
    next();
  };

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'admin') throw new ForbiddenError('Admin access required');
  next();
};
