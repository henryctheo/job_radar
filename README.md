![CI](https://github.com/YOUR-USERNAME/job-radar/actions/workflows/ci.yml/badge.svg)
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

## How it's tested
- Unit tests for parsing and database logic
- Playwright browser tests using page objects and fixtures

## Design decisions
- Using public job board APIs instead or scraping HTML for reliability and speed
- DB layer takes `now` as a param so tests control time
- Ambiguous remote text marks location as `unknown` instead of guessed

![Demo of site](job-radar.png)
