import type { Db } from './db';

export interface JobFilters {
  company?: string;
  q?: string; // text to look for in the job title
}

export interface JobRow {
  id: number;
  company: string;
  title: string;
  location: string | null;
  remote: string;
  url: string;
  first_seen_at: string;
}

/** Open jobs only (closed_at is NULL), newest first. */
export function listJobs(db: Db, filters: JobFilters = {}): JobRow[] {
  const where: string[] = ['j.closed_at IS NULL'];
  const params: Record<string, string> = {};

  if (filters.company) {
    where.push('c.name = @company');
    params.company = filters.company;
  }
  if (filters.q) {
    where.push('j.title LIKE @q');
    params.q = `%${filters.q}%`;
  }

  const sql = `
    SELECT j.id, c.name AS company, j.title, j.location, j.remote, j.url, j.first_seen_at
      FROM jobs j
      JOIN companies c ON c.id = j.company_id
     WHERE ${where.join(' AND ')}
     ORDER BY j.first_seen_at DESC, j.id DESC`;

  return db.prepare(sql).all(params) as JobRow[];
}

export function listCompanies(db: Db): string[] {
  const rows = db.prepare('SELECT name FROM companies ORDER BY name').all() as { name: string }[];
  return rows.map((r) => r.name);
}
