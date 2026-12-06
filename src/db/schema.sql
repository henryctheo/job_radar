CREATE TABLE IF NOT EXISTS companies (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL,          -- greenhouse | lever | ashby | careers_page
  board_token TEXT               -- the company's board id, if it has one
);

CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY,
  company_id INTEGER NOT NULL REFERENCES companies(id),
  external_id TEXT NOT NULL,     -- the source's own job id
  title TEXT NOT NULL,
  location TEXT,
  remote TEXT NOT NULL DEFAULT 'unknown',  -- yes | hybrid | unknown
  url TEXT NOT NULL,
  posted_at TEXT,
  first_seen_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  closed_at TEXT,
  UNIQUE (company_id, external_id)
);

CREATE TABLE IF NOT EXISTS applications (
  id INTEGER PRIMARY KEY,
  job_id INTEGER NOT NULL REFERENCES jobs(id),
  status TEXT NOT NULL,          -- applied | interviewing | rejected | offer
  applied_at TEXT,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS scrape_runs (
  id INTEGER PRIMARY KEY,
  source TEXT NOT NULL,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  jobs_found INTEGER,
  new_jobs INTEGER,
  error TEXT
);

CREATE INDEX IF NOT EXISTS idx_jobs_first_seen ON jobs(first_seen_at);
CREATE INDEX IF NOT EXISTS idx_jobs_company ON jobs(company_id);
