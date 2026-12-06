import { test, expect } from '@playwright/test';
import { openDb, upsertCompany, saveJobs } from '../../src/db/db';
import type { NormalizedJob } from '../../src/pipeline/normalize';

function job(id: string, title = `Job ${id}`): NormalizedJob {
  return {
    externalId: id,
    title,
    location: 'Remote - US',
    remote: 'yes',
    url: `https://example.com/${id}`,
    postedAt: null,
  };
}

test.describe('saveJobs', () => {
  test('inserts new jobs and does not duplicate them on a second run', () => {
    const db = openDb();
    const companyId = upsertCompany(db, { name: 'Acme', source: 'greenhouse', boardToken: 'acme' });

    const first = saveJobs(db, companyId, [job('1'), job('2')], '2026-12-01T00:00:00Z');
    expect(first.newCount).toBe(2);

    const second = saveJobs(db, companyId, [job('1'), job('2')], '2026-12-02T00:00:00Z');
    expect(second.newCount).toBe(0);

    const count = db.prepare('SELECT COUNT(*) AS n FROM jobs').get() as { n: number };
    expect(count.n).toBe(2);
  });

  test('marks a job closed when it disappears, and reopens it if it returns', () => {
    const db = openDb();
    const companyId = upsertCompany(db, { name: 'Acme', source: 'greenhouse', boardToken: 'acme' });

    saveJobs(db, companyId, [job('1'), job('2')], '2026-12-01T00:00:00Z');
    const run2 = saveJobs(db, companyId, [job('1')], '2026-12-02T00:00:00Z');
    expect(run2.closedCount).toBe(1);

    const closed = db.prepare("SELECT closed_at FROM jobs WHERE external_id = '2'").get() as {
      closed_at: string | null;
    };
    expect(closed.closed_at).toBe('2026-12-02T00:00:00Z');

    saveJobs(db, companyId, [job('1'), job('2')], '2026-12-03T00:00:00Z');
    const reopened = db.prepare("SELECT closed_at FROM jobs WHERE external_id = '2'").get() as {
      closed_at: string | null;
    };
    expect(reopened.closed_at).toBeNull();
  });
});
