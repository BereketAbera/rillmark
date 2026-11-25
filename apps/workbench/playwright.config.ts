import { defineConfig } from '@playwright/test'
import path from 'node:path'
const url = process.env.WORKBENCH_TEST_URL ?? 'http://localhost:5180'
export default defineConfig({
  testDir: './tests/e2e', workers: 1, retries: 0, timeout: 90000, expect: { timeout: 15000 },
  use: { baseURL: url, headless: process.env.RILLMARK_HEADED !== '1', channel: process.env.CI ? undefined : 'chrome', viewport: { width: 1440, height: 1000 }, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  reporter: [['list'], ['html', { open: 'never' }]],
  webServer: process.env.WORKBENCH_TEST_URL ? undefined : { command: 'npm run dev', url, timeout: 180000, reuseExistingServer: false, env: {
    WORKBENCH_TEST_AGENT: '1', WORKBENCH_DATA_DIR: path.resolve('data'),
    APP_ORIGIN: url, DATABASE_URL: process.env.TEST_DATABASE_URL ?? 'postgres://workbench:local-workbench-development@127.0.0.1:54329/workbench_test',
    SESSION_SECRET: 'only-for-tests-secret-with-more-than-32-characters', WORKBENCH_PASSWORD: 'only-for-tests-password',
    OPENAI_API_KEY: '', ANTHROPIC_API_KEY: '', AI_GATEWAY_API_KEY: '', OPENROUTER_API_KEY: '', WORKBENCH_MODELS: '', DEFAULT_MODEL:'auto', EMBEDDING_PROVIDER:'openrouter', EMBEDDING_MODEL:'openai/text-embedding-3-small',
  } },
})
