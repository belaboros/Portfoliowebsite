import { expect, test } from '@playwright/test';
import { at } from './sites.ts';

// AC12
for (const path of ['', 'portfolios/zoo-tickets/']) {
  test(`the menu on "/${path}" links to LinkedIn in a new tab`, async ({ page }) => {
    await page.goto(at('full', path));
    const link = page.getByRole('navigation').getByRole('link', { name: 'LinkedIn' });
    await expect(link).toHaveAttribute('href', 'https://www.linkedin.com/in/test-person/');
    await expect(link).toHaveAttribute('target', '_blank');
  });
}

for (const path of ['', 'portfolios/parcel-desk/']) {
  test(`the menu on "/${path}" has no LinkedIn link without an address`, async ({ page }) => {
    await page.goto(at('minimal', path));
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Portfolios' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'LinkedIn' })).toHaveCount(0);
  });
}

// AC14
test('an unknown address shows "Page not found" with a link to the home page', async ({ page }) => {
  const response = await page.goto(at('full', 'a/b/c'));
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  await page.getByRole('link', { name: 'Go to the home page' }).click();
  await expect(page).toHaveURL(at('full'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fixture headline');
});
