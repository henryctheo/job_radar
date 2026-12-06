// doc reference: https://docs.greenhouse.io/job-board.html#authentication

export interface GreenhouseJob {
  id: number;
  title: string;
  absolute_url: string;
  updated_at?: string;
  location?: { name?: string };
}

/**
 * Fetch the public job board for one company.
 * The board token is the last part of the company's Greenhouse URL,
 * for example boards.greenhouse.io/<token>. 
 */
export async function fetchGreenhouseJobs(boardToken: string): Promise<GreenhouseJob[]> {
  const url = `https://boards-api.greenhouse.io/v1/boards/${boardToken}/jobs`;
  
  // waiting for API to return
  const res = await fetch(url, { headers: { 'User-Agent': 'job-radar (personal project)' } });
  if (!res.ok) {
    throw new Error(`Greenhouse board "${boardToken}" returned HTTP ${res.status}`);
  }
  // cast the json data into our greenhouse format
  const data = (await res.json()) as { jobs?: GreenhouseJob[] };
  return data.jobs ?? [];
}
