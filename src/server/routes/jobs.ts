import { Router } from 'express';
import type { Db } from '../../db/db';
import { listCompanies, listJobs } from '../../db/queries';

export function jobsRouter(db: Db): Router {
  const router = Router();

  // GET /api/jobs?company=Acme&q=qa
  router.get('/jobs', (req, res) => {
    // Query-string values can be strings, arrays, or objects, so check the type.
    const company = typeof req.query.company === 'string' ? req.query.company : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : undefined;

    if (q && q.length > 100) {
      res.status(400).json({ error: 'q is too long (max 100 characters)' });
      return;
    }
    res.json({ jobs: listJobs(db, { company, q }) });
  });

  // GET /api/companies
  router.get('/companies', (_req, res) => {
    res.json({ companies: listCompanies(db) });
  });

  return router;
}
