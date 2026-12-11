import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Db } from '../db/database';
import { ConflictError, UnauthorizedError } from '../domain/errors';
import { UserRepository, type User } from '../repositories/user.repository';

const HASH_ROUNDS = 10;
const TOKEN_LIFETIME = '8h';

export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  name: string;
}

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly jwtSecret: string,
  ) {}

  register({ name, email, password }: Registration) {
    if (this.users.findByEmail(email)) {
      throw new ConflictError('This email is already registered');
    }
    const passwordHash = bcrypt.hashSync(password, HASH_ROUNDS);
    // Public registration can only ever create ordinary users.
    return this.session(this.users.create({ name, email, passwordHash, role: 'user' }));
  }

  login({ email, password }: Credentials) {
    const found = this.users.findByEmail(email);
    // One message for both cases, so callers cannot probe which emails exist.
    if (!found || !bcrypt.compareSync(password, found.passwordHash)) {
      throw new UnauthorizedError('Invalid email or password');
    }
    const { passwordHash: _hidden, ...user } = found;
    return this.session(user);
  }

  /** Resolves a bearer token to a user that still exists. */
  authenticate(token: string): User {
    try {
      const payload = jwt.verify(token, this.jwtSecret, { algorithms: ['HS256'] });
      const user = this.users.findById(Number(payload.sub));
      if (user) return user;
    } catch {
      // Expired, malformed and forged tokens are all treated the same way.
    }
    throw new UnauthorizedError('Your session is invalid or has expired');
  }

  private session(user: User) {
    const token = jwt.sign({ role: user.role }, this.jwtSecret, {
      subject: String(user.id),
      expiresIn: TOKEN_LIFETIME,
    });
    return { token, user };
  }
}

/** Admins are provisioned by the operator, never through the public API. */
export function ensureAdmin(db: Db, admin: Registration): void {
  const users = new UserRepository(db);
  if (users.findByEmail(admin.email)) return;
  users.create({
    name: admin.name,
    email: admin.email,
    passwordHash: bcrypt.hashSync(admin.password, HASH_ROUNDS),
    role: 'admin',
  });
}
