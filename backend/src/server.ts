import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from './app';
import { loadConfig } from './config';
import { createDatabase } from './db/database';
import { ensureAdmin } from './services/auth.service';

const config = loadConfig();
const db = createDatabase(config.databaseFile);
ensureAdmin(db, config.admin);

const app = createApp({ db, jwtSecret: config.jwtSecret });

// In a deployment the built SPA is served by the same process as the API.
const webRoot = fileURLToPath(new URL('../../frontend/dist', import.meta.url));
if (existsSync(webRoot)) {
  app.use(express.static(webRoot));
  app.get(/^\/(?!api).*/, (_req, res) => res.sendFile('index.html', { root: webRoot }));
}

app.listen(config.port, () => console.log(`API listening on http://localhost:${config.port}`));
