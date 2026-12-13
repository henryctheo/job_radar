import { test as base, expect } from '@playwright/test';
import { DashboardPage } from './pages/DashboardPage';

// A fixture: Playwright builds a DashboardPage for each test that asks for one.
export const test = base.extend<{ dashboard: DashboardPage }>({
  dashboard: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
});

export { expect };
