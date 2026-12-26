// @ts-check
const { defineConfig, devices } = require('@playwright/test');
const live = process.env.QA_TARGET === 'live';
const failure = process.env.QA_FAILURE_DEMO === '1';
const port = process.env.QA_PORT || '4173';
const baseURL = live ? 'https://the-internet.herokuapp.com' : 'http://127.0.0.1:' + port;
module.exports = defineConfig({
  testDir: './test',
  testMatch: failure ? '**/failure-demo.spec.js' : '**/*.spec.js',
  testIgnore: failure ? [] : '**/failure-demo.spec.js',
  timeout: live ? 120000 : 30000,
  expect: { timeout: live ? 20000 : 8000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI && !failure ? 1 : 0,
  workers: live || failure ? 1 : process.env.CI ? 2 : 2,
  outputDir: failure ? 'failure-results' : 'test-results',
  reporter: [
    ['list'],
    ['html', { outputFolder: failure ? 'failure-report' : 'playwright-report', open: 'never' }],
    ['./ai/reporter.js', { outputDir: failure ? 'failure-ai-report' : 'ai-report', target: live ? 'Public Herokuapp' : 'Local demo fixture' }]
  ],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    navigationTimeout: live ? 70000 : 15000,
    actionTimeout: live ? 25000 : 10000
  },
  projects: [{
    name: 'chromium',
    use: { ...devices['Desktop Chrome'],
      ...(process.env.PLAYWRIGHT_CHROMIUM_PATH ? { launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } } : {})
    }
  }],
  ...(live ? {} : { webServer: {
    command: 'node fixtures/server.js',
    url: baseURL + '/login',
    timeout: 15000,
    reuseExistingServer: false,
    env: { QA_PORT: port }
  } })
});
