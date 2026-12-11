import { loadConfig } from './config';
import { createDatabase } from './db/database';
import { seedDatabase } from './db/seed-data';

const { databaseFile, admin } = loadConfig();
seedDatabase(createDatabase(databaseFile), admin);
console.log(`Seeded ${databaseFile}. Admin login: ${admin.email}`);
