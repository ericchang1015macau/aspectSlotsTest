import { defineConfig, devices } from '@playwright/test';
import { loadRuntimeConfig } from './src/config/runtime';

const cfg = loadRuntimeConfig();

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: Number.parseInt(process.env.PW_WORKERS ?? '2', 10),
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  timeout: cfg.loadTimeoutMs + 30_000,
  expect: { timeout: 15_000 },

  use: {
    baseURL: cfg.backendBaseUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    viewport: { width: 1280, height: 800 },
    ignoreHTTPSErrors: true,
    actionTimeout: 15_000,
    navigationTimeout: cfg.loadTimeoutMs,
  },

  projects: [
    {
      name: 'sanity',
      testDir: './tests/sanity',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'sanity-mobile',
      testDir: './tests/sanity',
      // Pixel 5 emulates a mobile chromium so a single `playwright install
      // chromium` covers desktop + mobile sanity. Switch to iPhone 13 (webkit)
      // if you also `playwright install webkit`.
      use: { ...devices['Pixel 5'] },
    },
  ],
});
