import { expect, test } from '@playwright/test';
import { at, mockAppPaths, portfolioPaths } from './sites.ts';

const portfolios = portfolioPaths('real');
const pages = [
  '',
  ...portfolios,
  ...portfolios.map((path) => `${path}demo/`),
  ...mockAppPaths('real'),
];

for (const path of pages) {
  test(`"/${path}" loads without errors and only from this website`, async ({ page }) => {
    const problems: string[] = [];
    page.on('request', (request) => {
      const url = request.url();
      if (/^https?:/.test(url) && !url.startsWith(at('real'))) problems.push(`other website: ${url}`);
    });
    page.on('response', (response) => {
      if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
    });
    page.on('requestfailed', (request) => {
      // Browsers cancel video requests on purpose once they have the part they need.
      if (request.resourceType() !== 'media') problems.push(`failed: ${request.url()}`);
    });
    page.on('pageerror', (error) => problems.push(`script error: ${error.message}`));

    const response = await page.goto(at('real', path));
    expect(response?.status()).toBe(200);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    expect(problems).toEqual([]);
  });
}
