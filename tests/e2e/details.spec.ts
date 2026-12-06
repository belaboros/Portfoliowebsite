import { expect, test } from '@playwright/test';
import { at } from './sites.ts';

const zoo = at('full', 'portfolios/zoo-tickets/');
const note = 'This mock app works best on a larger screen.';

// AC6
test('shows all content of a portfolio', async ({ page }) => {
  await page.goto(zoo);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Zoo tickets & tours');
  await expect(page.getByText('Leisure', { exact: true })).toBeVisible();
  await expect(page.getByText('The long description of the zoo portfolio.')).toBeVisible();
  await expect(page.getByText('It has a second paragraph with bold text.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open the mock app' })).toBeVisible();

  await expect(page.getByRole('heading', { name: 'Screenshots' })).toBeVisible();
  for (const [alt, caption] of [
    ['First screen of the zoo mock app', 'Choosing a day'],
    ['Second screen of the zoo mock app', 'Paying for tickets'],
  ]) {
    const figure = page.getByRole('figure').filter({ hasText: caption });
    const image = figure.getByRole('img', { name: alt });
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }

  await expect(page.getByRole('heading', { name: 'See it in use' })).toBeVisible();
  const video = page.getByRole('figure').filter({ hasText: 'Buying two tickets' }).locator('video');
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute('controls');
  // The file loads, but doesn't play.
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.readyState)).toBeGreaterThan(0);
  await page.waitForTimeout(500);
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused && v.currentTime === 0)).toBe(true);
});

// AC7
test('leaves out sections without content', async ({ page }) => {
  await page.goto(at('minimal', 'portfolios/parcel-desk/'));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Parcel desk');
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(0);
  await expect(page.getByText(/Screenshots|See it in use/)).toHaveCount(0);
});

// AC10
test('a narrow screen shows a note, and the mock app still opens', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto(zoo);
  await expect(page.getByText(note)).toBeVisible();
  await page.getByRole('link', { name: 'Open the mock app' }).click();
  await expect(page.frameLocator('iframe').getByRole('heading', { name: 'Choose a day' })).toBeVisible();
});

test('a wide screen shows no note', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(zoo);
  await expect(page.getByRole('link', { name: 'Open the mock app' })).toBeVisible();
  await expect(page.getByText(note)).toBeHidden();
});
