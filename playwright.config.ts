import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  projects: [
    // Pure-function and database tests: no browser needed.
    { name: 'unit', testDir: './tests/unit' },
    // Add 'api' and 'e2e' projects later, when the server and dashboard exist.
  ],
});
