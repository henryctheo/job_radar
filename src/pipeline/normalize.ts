// File for making job data from each website the same format

import type { GreenhouseJob } from '../sources/greenhouse';

export type RemoteStatus = 'yes' | 'hybrid' | 'unknown';

export interface NormalizedJob {
  externalId: string;
  title: string;
  location: string | null;
  remote: RemoteStatus;
  url: string;
  postedAt: string | null;
}

/**
 * Decide whether a location string means remote work.
 * Ambiguous strings (for example "Remote/Hybrid if local to Maryland")
 * return 'unknown' instead of guessing.
 */
export function detectRemote(text: string | null | undefined): RemoteStatus {
  const t = (text ?? '').toLowerCase();
  const remote = /\bremote\b/.test(t);
  const hybrid = /\bhybrid\b/.test(t);
  if (remote && hybrid) return 'unknown';
  if (remote) return 'yes';
  if (hybrid) return 'hybrid';
  return 'unknown';
}

export function normalizeGreenhouse(job: GreenhouseJob): NormalizedJob {
  const location = job.location?.name ?? null;
  return {
    externalId: String(job.id),
    title: job.title,
    location,
    remote: detectRemote(location),
    url: job.absolute_url,
    postedAt: job.updated_at ?? null,
  };
}
