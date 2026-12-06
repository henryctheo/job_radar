import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { detectRemote, normalizeGreenhouse } from '../../src/pipeline/normalize';
import type { GreenhouseJob } from '../../src/sources/greenhouse';

test.describe('detectRemote', () => {
  const cases: Array<[string | null, string]> = [
    ['Remote - US', 'yes'],
    ['Remote - Canada', 'yes'],
    ['Hybrid - Chicago', 'hybrid'],
    ['Remote/Hybrid if local to Maryland', 'unknown'],
    ['Grand Rapids, MI', 'unknown'],
    [null, 'unknown'],
    ['Hybrid, remote Fridays', 'unknown']
  ];
  for (const [input, expected] of cases) {
    test(`${JSON.stringify(input)} -> ${expected}`, () => {
      expect(detectRemote(input)).toBe(expected);
    });
  }
});

test.describe('normalizeGreenhouse', () => {
  const samplePath = path.join(__dirname, '..', 'testdata', 'greenhouse-sample.json');
  const sample = JSON.parse(fs.readFileSync(samplePath, 'utf8')) as { jobs: GreenhouseJob[] };

  test('maps fields from a saved API response', () => {
    const job = normalizeGreenhouse(sample.jobs[0]);
    expect(job).toEqual({
      externalId: '1001',
      title: 'QA Automation Engineer',
      location: 'Remote - US',
      remote: 'yes',
      url: 'https://example.com/jobs/1001',
      postedAt: '2026-12-01T10:00:00-05:00',
    });
  });

  test('handles a job with no location', () => {
    const job = normalizeGreenhouse({ id: 5, title: 'X', absolute_url: 'https://example.com/5' });
    expect(job.location).toBeNull();
    expect(job.remote).toBe('unknown');
  });
});
