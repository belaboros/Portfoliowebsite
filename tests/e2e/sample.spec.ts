// Tests of the sample portfolio. Delete this file together with content/portfolios/lamp-shop/.
import { expect, test } from '@playwright/test';
import { at } from './sites.ts';

// AC11
test('the cart of the lamp shop shows product, quantity and total price', async ({ page }) => {
  await page.goto(at('real', 'portfolios/lamp-shop/demo/'));
  const app = page.frameLocator('iframe');
  await app.getByRole('link', { name: 'Fjell' }).click();
  await expect(app.getByRole('heading', { name: 'Fjell' })).toBeVisible();
  await expect(app.getByText('€129', { exact: true })).toBeVisible();
  await app.getByRole('button', { name: 'Increase quantity' }).click();
  await app.getByRole('button', { name: 'Add to cart' }).click();
  await app.getByRole('link', { name: 'View cart' }).click();

  await expect(app.getByRole('heading', { name: 'Your cart' })).toBeVisible();
  const line = app.locator('.line');
  await expect(line).toHaveCount(1);
  await expect(line).toContainText('Fjell');
  await expect(line.locator('.qty span')).toHaveText('2');
  await expect(app.locator('.total')).toHaveText('Total€258');
});

test('the lamp shop is marked as a sample and has all kinds of content', async ({ page }) => {
  await page.goto(at('real'));
  const tile = page.getByRole('listitem').filter({ hasText: 'Lamp shop (sample)' });
  await expect(tile.locator('video')).toBeVisible();
  await tile.getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lamp shop (sample)');
  expect(await page.getByRole('figure').getByRole('img').count()).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole('figure').locator('video')).toHaveCount(1);
});
