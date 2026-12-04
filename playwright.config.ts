import { defineConfig } from '@playwright/test'

const deployedSite = process.env.RILLMARK_SITE_URL

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  expect: { timeout: 7_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: deployedSite || 'http://127.0.0.1:5173',
    headless: process.env.RILLMARK_HEADED !== '1',
    viewport: { width: 1440, height: 1000 },
    colorScheme: 'light',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', testMatch: /(?:release|rich-components|layout|illustrations)\.spec\.ts/, use: { browserName: 'firefox' } },
    { name: 'webkit', testMatch: /(?:release|rich-components|layout|illustrations)\.spec\.ts/, use: { browserName: 'webkit' } },
  ],
  webServer: deployedSite ? undefined : { command: 'npm run dev -- --port 5173 --strictPort', url: 'http://127.0.0.1:5173', reuseExistingServer: !process.env.CI, timeout: 30_000 },
})
