import path from 'node:path';
import { openDb } from '../db/db';
import { createApp } from './app';

const db = openDb(path.join(process.cwd(), 'data', 'job-radar.db'));
const port = Number(process.env.PORT ?? 3000);

createApp(db).listen(port, '127.0.0.1', () => {
  console.log(`job-radar running at http://127.0.0.1:${port}`);
});
