import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../http/validate';
import type { AuthService } from '../services/auth.service';

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email'));

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  email,
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
});

const loginSchema = z.object({ email, password: z.string().min(1, 'Password is required') });

export function authRoutes(auth: AuthService): Router {
  const router = Router();
  router.post('/register', (req, res) => {
    res.status(201).json(auth.register(validate(registerSchema, req.body)));
  });
  router.post('/login', (req, res) => {
    res.json(auth.login(validate(loginSchema, req.body)));
  });
  return router;
}
