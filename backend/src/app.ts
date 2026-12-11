import cors from 'cors';
import express from 'express';
import type { Db } from './db/database';
import { requireAuth } from './http/auth.middleware';
import { errorHandler } from './http/error.middleware';
import { UserRepository } from './repositories/user.repository';
import { authRoutes } from './routes/auth.routes';
import { AuthService } from './services/auth.service';

export interface AppDependencies {
  db: Db;
  jwtSecret: string;
  /** Injected so tests can control "now". */
  clock?: () => Date;
}

/** Composition root: builds the object graph and wires the routes. */
export function createApp({ db, jwtSecret }: AppDependencies) {
  const auth = new AuthService(new UserRepository(db), jwtSecret);

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '10kb' }));
  app.use('/api/auth', authRoutes(auth));
  app.use('/api/events', requireAuth(auth));
  app.use(errorHandler);
  return app;
}
