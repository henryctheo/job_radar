import { openDb, saveJobs, upsertCompany, type Db } from '../../src/db/db';
import type { NormalizedJob, RemoteStatus } from '../../src/pipeline/normalize';

function job(id: string, title: string, location: string, remote: RemoteStatus): NormalizedJob {
  return {
    externalId: id,
    title,
    location,
    remote,
    url: `https://example.com/jobs/${id}`,
    postedAt: null,
  };
}

/**
 * A small, fixed set of data. Tests rely on exactly these values:
 *   5 open jobs total (Acme: 3, Globex: 2); 2 titles contain "QA".
 */
export function seedTestDb(): Db {
  const db = openDb(); // in-memory
  const acme = upsertCompany(db, { name: 'Acme', source: 'greenhouse', boardToken: 'acme' });
  const globex = upsertCompany(db, { name: 'Globex', source: 'greenhouse', boardToken: 'globex' });

  saveJobs(
    db,
    acme,
    [
      job('a1', 'QA Automation Engineer', 'Remote - US', 'yes'),
      job('a2', 'Test Engineer', 'Remote/Hybrid if local to Maryland', 'unknown'),
      job('a3', 'Software Engineer', 'Grand Rapids, MI', 'unknown'),
    ],
    '2026-12-01T00:00:00Z',
  );
  saveJobs(
    db,
    globex,
    [
      job('g1', 'Senior QA Engineer', 'Remote - US', 'yes'),
      job('g2', 'Data Engineer', 'Hybrid - Chicago', 'hybrid'),
    ],
    '2026-12-02T00:00:00Z',
  );
  return db;
}
