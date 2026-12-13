import express from 'express';
import path from 'node:path';
import type { Db } from '../db/db';
import { jobsRouter } from './routes/jobs';

/** Build the web app. Takes the database as a parameter so tests can give it test data. */
export function createApp(db: Db) {
  const app = express();
  app.use('/api', jobsRouter(db));
  app.use(express.static(path.join(__dirname, '..', 'web')));
  return app;
}
