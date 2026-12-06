import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';
import { at, sites } from './tests/e2e/sites.ts';

const astro = 'node node_modules/astro/bin/astro.mjs';

// On macOS 27, Firefox stops with "Could not find profile folder" because it can't create its
// folder in ~/Library/Application Support. It gets a home folder of its own instead.
function firefoxOnMac() {
  const home = resolve('node_modules/.tests/firefox-home');
  mkdirSync(`${home}/Library/Application Support`, { recursive: true });
  return { env: { PATH: '/usr/bin:/bin', TMPDIR: tmpdir(), HOME: home, CFFIXED_USER_HOME: home } };
}

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: { trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        launchOptions: process.platform === 'darwin' ? firefoxOnMac() : {},
      },
    },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: (Object.keys(sites) as (keyof typeof sites)[]).map((name) => ({
    name,
    // --ignore-lock lets the servers run next to each other, and next to `npm run preview`.
    command: `${astro} build && ${astro} preview --ignore-lock --port ${sites[name].port}`,
    url: at(name),
    env: {
      CONTENT_DIR: sites[name].content,
      OUT_DIR: `node_modules/.tests/${name}/dist`,
      CACHE_DIR: `node_modules/.tests/${name}/cache`,
      ASTRO_TELEMETRY_DISABLED: '1',
    },
  })),
});
