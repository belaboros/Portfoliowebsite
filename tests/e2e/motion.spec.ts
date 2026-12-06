import { expect, test } from '@playwright/test';
import { at } from './sites.ts';

// AC17
test.describe('with reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  for (const path of ['', 'portfolios/zoo-tickets/']) {
    test(`"/${path}" has no fade-in effects`, async ({ page }) => {
      await page.goto(at('full', path));
      await expect(page.locator('.fade').first()).toHaveCSS('animation-name', 'none');
      expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    });
  }

  test('the preview video plays only after the visitor starts it', async ({ page }) => {
    await page.goto(at('full'));
    const video = page.locator('video');
    const isPaused = () => video.evaluate((v: HTMLVideoElement) => v.paused);
    await video.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    expect(await isPaused()).toBe(true);

    await page.getByRole('button', { name: 'Play preview: Zoo tickets & tours' }).click();
    await expect.poll(isPaused).toBe(false);
  });
});

// Shows that the check above can fail.
test('without reduced motion the pages fade in', async ({ page }) => {
  await page.goto(at('full'));
  await expect(page.locator('.fade').first()).toHaveCSS('animation-name', /fade/);
});
