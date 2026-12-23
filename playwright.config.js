import { defineConfig, devices } from '@playwright/test'

// The end-to-end suite drives the real app in Chrome, against the production
// build served by `vite preview`, so it tests exactly what ships. It uses the
// Chrome installed on the machine (channel: 'chrome'). Without one, run
// `npx playwright install chromium` and set PW_CHANNEL= (empty) to use
// Playwright's own browser instead.
const channel = process.env.PW_CHANNEL ?? 'chrome'

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5191',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'], ...(channel ? { channel } : {}) } }],
  webServer: {
    command: 'npm run build && npx vite preview --port 5191 --strictPort',
    url: 'http://localhost:5191',
    reuseExistingServer: true,
    timeout: 180_000,
  },
})
