import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'on-first-retry',
  },
  // Playwright starts this server before the tests and stops it afterwards.
  webServer: {
    command: 'npx tsx tests/e2e/start-test-server.ts',
    url: `http://127.0.0.1:${PORT}/api/companies`,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(PORT) },
  },
  projects: [
    // Pure-function and database tests: no browser needed.
    { name: 'unit', testDir: './tests/unit' },
    // Browser tests against the dashboard.
    { name: 'e2e', testDir: './tests/e2e', use: { ...devices['Desktop Chrome'] } },
  ],
});
