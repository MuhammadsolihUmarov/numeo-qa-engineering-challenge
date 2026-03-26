import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  //workers: 3,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : undefined,
  timeout: 30000,

  reporter: process.env.CI
    ? [['html', { open: 'never' }], ['github'], ['list']]
    : [['html', { open: 'never' }], ['list']],

  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
    actionTimeout: 10000,
  },

  projects: [
    // API tests — no browser needed
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: 'http://localhost:3001',
      },
    },
    // E2E tests — browser-based
    {
      name: 'e2e',
      testDir: './tests/e2e',
      use: {
        ...devices['Desktop Firefox', 'Desktop Chrome', "Edge"],
        baseURL: 'http://localhost:5173',
      },
    },
  ],

  webServer: [
    {
      command: 'cd backend && node src/server.js',
      port: 3001,
      reuseExistingServer: !process.env.CI,
      env: {
        FLAKY_ENABLED: 'false',
        PORT: '3001',
      },
      stdout: 'pipe',
      stderr: 'pipe',
    },
    {
      command: 'cd frontend && npx vite --port 5173',
      port: 5173,
      reuseExistingServer: !process.env.CI,
      stdout: 'pipe',
      stderr: 'pipe',
    },
  ],
});