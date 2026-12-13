import { createApp } from '../../src/server/app';
import { seedTestDb } from './seed';

const port = Number(process.env.PORT ?? 3100);

createApp(seedTestDb()).listen(port, '127.0.0.1', () => {
  console.log(`test server running at http://127.0.0.1:${port}`);
});
