import { test, expect } from './fixtures';

test.describe('dashboard', () => {
  test('shows all open jobs on load', async ({ dashboard }) => {
    await dashboard.goto();
    await expect(dashboard.rows).toHaveCount(5);
    await expect(dashboard.count).toHaveText('5 jobs');
  });

  test('filters by company', async ({ dashboard }) => {
    await dashboard.goto();
    await dashboard.selectCompany('Globex');
    await expect(dashboard.rows).toHaveCount(2);
    await expect(dashboard.count).toHaveText('2 jobs');
    await expect(dashboard.rows.first()).toContainText('Globex');
  });

  test('searches by job title', async ({ dashboard }) => {
    await dashboard.goto();
    await dashboard.search('QA');
    await expect(dashboard.rows).toHaveCount(2);
    await expect(dashboard.rows).toContainText(['QA', 'QA']);
  });

  test('combines the company filter with search', async ({ dashboard }) => {
    await dashboard.goto();
    await dashboard.selectCompany('Acme');
    await dashboard.search('QA');
    await expect(dashboard.rows).toHaveCount(1);
    await expect(dashboard.rows.first()).toContainText('QA Automation Engineer');
  });

  test('shows an empty state when nothing matches', async ({ dashboard }) => {
    await dashboard.goto();
    await dashboard.search('zzz-no-such-job');
    await expect(dashboard.emptyState).toBeVisible();
    await expect(dashboard.rows).toHaveCount(0);
    await expect(dashboard.count).toHaveText('0 jobs');
  });

  test('clearing the search restores the full list', async ({ dashboard }) => {
    await dashboard.goto();
    await dashboard.search('QA');
    await expect(dashboard.rows).toHaveCount(2);
    await dashboard.search('');
    await expect(dashboard.rows).toHaveCount(5);
    await expect(dashboard.emptyState).toBeHidden();
  });

  test('job titles link to the posting', async ({ dashboard }) => {
    await dashboard.goto();
    const link = dashboard.rows.first().getByRole('link');
    await expect(link).toHaveAttribute('href', /^https:\/\/example\.com\/jobs\//);
  });

  test('shows an error banner when the jobs API fails', async ({ page, dashboard }) => {
    // Intercept the browser's request and answer with a server error.
    await page.route(/\/api\/jobs/, (route) =>
      route.fulfill({ status: 500, json: { error: 'boom' } }),
    );
    await dashboard.goto();
    await expect(dashboard.errorBanner).toBeVisible();
    await expect(dashboard.errorBanner).toContainText('Could not load jobs');
    await expect(dashboard.rows).toHaveCount(0);
  });
});
