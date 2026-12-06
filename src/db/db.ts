import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import type { NormalizedJob } from '../pipeline/normalize';

export type Db = Database.Database;

// db lives in ram
export function openDb(file = ':memory:'): Db {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma('foreign_keys = ON');
  db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  return db;
}

export function upsertCompany(
  db: Db,
  c: { name: string; source: string; boardToken?: string | null },
): number {
  // insert, or update if exists
  db.prepare(
    `INSERT INTO companies (name, source, board_token)
     VALUES (@name, @source, @boardToken)
     ON CONFLICT(name) DO UPDATE SET source = excluded.source, board_token = excluded.board_token`,
  ).run({ name: c.name, source: c.source, boardToken: c.boardToken ?? null });
  const row = db.prepare('SELECT id FROM companies WHERE name = ?').get(c.name) as { id: number };
  return row.id;
}

/**
 * Save one scrape's worth of jobs for a company.
 * - New jobs are inserted with first_seen_at = now.
 * - Jobs seen again get last_seen_at updated (and are reopened if they were closed).
 * - Jobs not seen in this run are marked closed.
 * `now` is a parameter so tests can control time.
 */
export function saveJobs(
  db: Db,
  companyId: number,
  jobs: NormalizedJob[],
  now: string = new Date().toISOString(),
): { newCount: number; closedCount: number } {
  const find = db.prepare('SELECT id FROM jobs WHERE company_id = ? AND external_id = ?');
  const insert = db.prepare(
    `INSERT INTO jobs
       (company_id, external_id, title, location, remote, url, posted_at, first_seen_at, last_seen_at)
     VALUES (@companyId, @externalId, @title, @location, @remote, @url, @postedAt, @now, @now)`,
  );
  const update = db.prepare(
    `UPDATE jobs
        SET title = @title, location = @location, remote = @remote, url = @url,
            last_seen_at = @now, closed_at = NULL
      WHERE id = @id`,
  );
  const close = db.prepare(
    `UPDATE jobs SET closed_at = @now
      WHERE company_id = @companyId AND last_seen_at < @now AND closed_at IS NULL`,
  );

  const run = db.transaction(() => {
    let newCount = 0;
    for (const j of jobs) {
      const existing = find.get(companyId, j.externalId) as { id: number } | undefined;
      if (existing) {
        update.run({
          id: existing.id,
          title: j.title,
          location: j.location,
          remote: j.remote,
          url: j.url,
          now,
        });
      } else {
        insert.run({
          companyId,
          externalId: j.externalId,
          title: j.title,
          location: j.location,
          remote: j.remote,
          url: j.url,
          postedAt: j.postedAt,
          now,
        });
        newCount++;
      }
    }
    const closedCount = close.run({ companyId, now }).changes;
    return { newCount, closedCount };
  });

  return run();
}
