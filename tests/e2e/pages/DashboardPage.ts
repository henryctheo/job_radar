import type { Locator, Page } from '@playwright/test';

/**
 * Page object: the one place that knows how to find things on the dashboard.
 * If the page changes, you fix it here instead of in every test.
 */
export class DashboardPage {
  readonly companyFilter: Locator;
  readonly searchInput: Locator;
  readonly rows: Locator;
  readonly count: Locator;
  readonly emptyState: Locator;
  readonly errorBanner: Locator;

  constructor(private readonly page: Page) {
    // Prefer locators that match how a user sees the page (label, role, text).
    this.companyFilter = page.getByLabel('Company');
    this.searchInput = page.getByLabel('Search');
    this.emptyState = page.getByText('No jobs match your filters.');
    this.errorBanner = page.getByRole('alert');
    // Test ids only where there is no good user-facing handle.
    this.rows = page.getByTestId('job-row');
    this.count = page.getByTestId('result-count');
  }

  async goto() {
    await this.page.goto('/');
  }

  async selectCompany(name: string) {
    await this.companyFilter.selectOption({ label: name });
  }

  async search(text: string) {
    await this.searchInput.fill(text);
  }
}
