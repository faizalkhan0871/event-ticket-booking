import type { Db } from '../db/database';

export type Role = 'user' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface UserWithPassword extends User {
  passwordHash: string;
}

/** The only place that knows how users are stored. */
export class UserRepository {
  constructor(private readonly db: Db) {}

  findByEmail(email: string): UserWithPassword | undefined {
    return this.db
      .prepare('SELECT id, name, email, role, password_hash AS passwordHash FROM users WHERE email = ?')
      .get(email) as UserWithPassword | undefined;
  }

  findById(id: number): User | undefined {
    return this.db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(id) as
      | User
      | undefined;
  }

  create(user: Omit<UserWithPassword, 'id'>): User {
    const { lastInsertRowid } = this.db
      .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (@name, @email, @passwordHash, @role)')
      .run(user);
    return this.findById(Number(lastInsertRowid))!;
  }
}
