import fs from 'node:fs';
import path from 'node:path';
import { fetchGreenhouseJobs } from '../sources/greenhouse';
import { normalizeGreenhouse } from './normalize';
import { openDb, upsertCompany, saveJobs } from '../db/db';

interface CompanyConfig {
  name: string;
  source: 'greenhouse';
  boardToken: string;
}

async function main() {
  const configPath = path.join(__dirname, '..', '..', 'config', 'companies.json');
  const companies = JSON.parse(fs.readFileSync(configPath, 'utf8')) as CompanyConfig[];
  const db = openDb(path.join(process.cwd(), 'data', 'job-radar.db'));

  for (const c of companies) {
    try {
      const raw = await fetchGreenhouseJobs(c.boardToken);
      const jobs = raw.map(normalizeGreenhouse);
      const companyId = upsertCompany(db, c);
      const { newCount, closedCount } = saveJobs(db, companyId, jobs);
      console.log(`${c.name}: ${jobs.length} jobs, ${newCount} new, ${closedCount} closed`);
    } catch (err) {
      // TODO: record failures in the scrape_runs table instead of only logging
      console.error(`${c.name}: failed`, err);
      process.exitCode = 1;
    }
  }
  db.close();
}

main();
