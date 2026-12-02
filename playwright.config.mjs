// END-TO-END + PERFORMANCE TESTS (real browsers, real clicks)
import { defineConfig, devices } from '@playwright/test';
import cfg from './kit.config.mjs';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const appDir = dirname(fileURLToPath(import.meta.url));

// On a machine with only a ready-made Chromium (no Playwright download), PW_CHROMIUM points at it and the phone
// project borrows Chromium with the iPhone's screen. CI downloads the real browsers and leaves this unset.
const localChromium = process.env.PW_CHROMIUM;
const borrow = localChromium ? { browserName: 'chromium', launchOptions: { executablePath: localChromium } } : {};

const baseURL = `http://127.0.0.1:${cfg.port}`;

export default defineConfig({
  testDir: 'tests',
  testMatch: ['e2e/**/*.spec.{js,mjs}', 'perf/**/*.spec.{js,mjs}'],
  outputDir: 'reports/test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI
    ? [['github'], ['html', { outputFolder: 'reports/playwright', open: 'never' }]]
    : [['dot'], ['html', { outputFolder: 'reports/playwright', open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: localChromium ? 'off' : 'retain-on-failure',
  },
  projects: [
    { name: 'desktop-chrome', use: { ...devices['Desktop Chrome'], ...borrow } },
    { name: 'iphone', use: { ...devices['iPhone 14'], ...borrow, ...(localChromium ? { defaultBrowserType: 'chromium' } : {}) } },
  ],
  webServer: {
    command: `node bin/bandwagon-engine.mjs --demo --port ${cfg.port}`,
    cwd: appDir,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
