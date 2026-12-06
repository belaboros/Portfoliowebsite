import { expect, test } from '@playwright/test';
import { at } from './sites.ts';

const details = at('full', 'portfolios/zoo-tickets/');

// AC8
test('the mock app opens in the same tab below a bar', async ({ page, context }) => {
  await page.goto(details);
  await page.getByRole('link', { name: 'Open the mock app' }).click();
  await expect(page).toHaveURL(`${details}demo/`);
  expect(context.pages()).toHaveLength(1);

  const bar = page.getByRole('banner');
  await expect(bar).toContainText('Zoo tickets & tours');
  await expect(bar.getByRole('link', { name: 'Back to details' })).toBeVisible();

  const heading = page.frameLocator('iframe').getByRole('heading', { name: 'Choose a day' });
  await expect(heading).toBeVisible();
  await expect(heading).toHaveCSS('color', 'rgb(0, 100, 0)'); // from the app's own css/app.css

  // The app uses the full page below the bar.
  const barBox = (await bar.boundingBox())!;
  const appBox = (await page.locator('iframe').boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(appBox.y).toBeCloseTo(barBox.height, 0);
  expect(appBox.width).toBe(viewport.width);
  expect(appBox.y + appBox.height).toBeCloseTo(viewport.height, 0);
});

// AC9
test('the bar stays on every screen of the mock app and leads back', async ({ page }) => {
  await page.goto(`${details}demo/`);
  const app = page.frameLocator('iframe');
  const back = page.getByRole('banner').getByRole('link', { name: 'Back to details' });

  await app.getByRole('link', { name: 'Continue to payment' }).click();
  await expect(app.getByRole('heading', { name: 'Pay for tickets' })).toBeVisible();
  await expect(back).toBeVisible();

  // A link that tries to replace the whole page must not remove the bar.
  await app.getByRole('link', { name: 'Leave through the top window' }).click();
  await page.waitForTimeout(500);
  await expect(page).toHaveURL(`${details}demo/`);
  await expect(back).toBeVisible();

  await back.click();
  await expect(page).toHaveURL(details);
});
