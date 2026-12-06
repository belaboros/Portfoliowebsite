import { expect, test, type Locator } from '@playwright/test';
import { at } from './sites.ts';

const currentTime = (video: Locator) => video.evaluate((v: HTMLVideoElement) => v.currentTime);
const isPaused = (video: Locator) => video.evaluate((v: HTMLVideoElement) => v.paused);

// AC1
test('shows the name, the intro and the tiles in the configured order', async ({ page }) => {
  await page.goto(at('full'));
  await expect(page.getByRole('banner')).toContainText('Test Person');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fixture headline');
  await expect(page.getByText('Fixture intro of one sentence.')).toBeVisible();
  await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText([
    'Zoo tickets & tours',
    'Household budget planner',
  ]);
});

// AC2
test('a tile shows title, domain, short description and preview video', async ({ page }) => {
  await page.goto(at('full'));
  const tile = page.getByRole('listitem').filter({ hasText: 'Zoo tickets & tours' });
  await expect(tile.getByText('Leisure', { exact: true })).toBeVisible();
  await expect(tile.getByText('Choose a day and buy tickets for the zoo.')).toBeVisible();
  await expect(tile.locator('video')).toBeVisible();
});

// AC2 and AC3
test('a tile without a preview video shows the cover image', async ({ page }) => {
  await page.goto(at('minimal'));
  const tile = page.getByRole('listitem');
  await expect(tile.getByRole('heading', { name: 'Parcel desk' })).toBeVisible();
  await expect(tile.getByText('Logistics', { exact: true })).toBeVisible();
  await expect(tile.getByText('Register parcels at a front desk.')).toBeVisible();

  const cover = tile.getByRole('img', { name: 'Cover of the parcel mock app' });
  await expect(cover).toBeVisible();
  await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(tile.locator('video')).toHaveCount(0);
  await expect(tile.getByRole('button')).toHaveCount(0);
});

// AC3
test('the preview video plays silently in a loop while visible, and can be paused', async ({ page }) => {
  await page.goto(at('full'));
  const video = page.locator('video');
  await video.scrollIntoViewIfNeeded();
  await expect.poll(() => currentTime(video)).toBeGreaterThan(0.2);
  expect(await video.evaluate((v: HTMLVideoElement) => v.muted && v.loop)).toBe(true);

  await page.getByRole('button', { name: 'Pause preview: Zoo tickets & tours' }).click();
  await expect.poll(() => isPaused(video)).toBe(true);

  // Scrolling away and back doesn't restart a video that the visitor paused.
  await page.setViewportSize({ width: 1280, height: 300 });
  await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
  await expect(video).not.toBeInViewport();
  await video.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  expect(await isPaused(video)).toBe(true);
  await expect(page).toHaveURL(at('full'));

  await page.getByRole('button', { name: 'Play preview: Zoo tickets & tours' }).click();
  await expect.poll(() => isPaused(video)).toBe(false);
});

test('the preview video stops while its tile is out of view', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 300 });
  await page.goto(at('full'));
  const video = page.locator('video');
  await video.scrollIntoViewIfNeeded();
  await expect.poll(() => isPaused(video)).toBe(false);
  await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
  await expect.poll(() => isPaused(video)).toBe(true);
});

test('the preview button works while only the bottom of the video is visible', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto(at('full'));
  const video = page.locator('video');
  await video.evaluate((v) => {
    const { top, height } = v.getBoundingClientRect();
    scrollTo({ top: scrollY + top + height * 0.85, behavior: 'instant' });
  });
  await expect(video).not.toBeInViewport({ ratio: 0.25 });

  // Not with click(), which scrolls the page in Firefox.
  const clickInPlace = async (name: string) => {
    const box = (await page.getByRole('button', { name }).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  };
  await clickInPlace('Pause preview: Zoo tickets & tours');
  await expect.poll(() => isPaused(video)).toBe(true);
  await clickInPlace('Play preview: Zoo tickets & tours');
  await expect.poll(() => isPaused(video)).toBe(false);
  await expect(video).not.toBeInViewport({ ratio: 0.25 });
});

// AC4
test('without portfolios it says that they are coming soon', async ({ page }) => {
  await page.goto(at('empty'));
  await expect(page.getByText('Portfolios are coming soon')).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(0);
});

// AC5
test('a tile opens the details page in the same tab, at an address that can be shared', async ({ page, context }) => {
  const address = at('full', 'portfolios/zoo-tickets/');
  const heading = page.getByRole('heading', { level: 1 });
  await page.goto(at('full'));
  // Not on the title: the link covers the whole tile. "force" because the link is above the text.
  await page.getByText('Choose a day and buy tickets for the zoo.').click({ force: true });
  await expect(page).toHaveURL(address);
  await expect(heading).toHaveText('Zoo tickets & tours');
  expect(context.pages()).toHaveLength(1);

  await page.goto(address);
  await expect(heading).toHaveText('Zoo tickets & tours');
});
