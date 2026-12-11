const DEV_SECRET = 'dev-only-secret-change-me';
const DEV_ADMIN_PASSWORD = 'Admin@12345';

/** Reads settings from the environment and fails fast on unsafe production values. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  const production = env.NODE_ENV === 'production';
  if (production && !env.JWT_SECRET) throw new Error('JWT_SECRET must be set in production');
  if (production && !env.ADMIN_PASSWORD) throw new Error('ADMIN_PASSWORD must be set in production');

  return {
    port: Number(env.PORT ?? 4000),
    databaseFile: env.DATABASE_FILE ?? 'data/tickets.db',
    jwtSecret: env.JWT_SECRET ?? DEV_SECRET,
    admin: {
      name: 'Admin',
      email: env.ADMIN_EMAIL ?? 'admin@example.com',
      password: env.ADMIN_PASSWORD ?? DEV_ADMIN_PASSWORD,
    },
  };
}
