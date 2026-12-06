# job-radar

Pulls remote QA and test-automation postings from company job boards into a SQLite database, with a Playwright test suite.

## Setup

```bash
npm install better-sqlite3
npm install -D @playwright/test typescript tsx @types/node @types/better-sqlite3
npx playwright install   # only needed once browser (e2e) tests
```

## Commands

```bash
npm run test:unit 
npm run scrape      # fetch jobs for every company in config/companies.json
npm run typecheck
```
