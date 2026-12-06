import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, portfolioPaths } from './sites.ts';

// Without motion, so that no text is checked while it fades in.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

for (const site of ['real', 'full', 'minimal', 'empty'] as const) {
  for (const path of ['', ...portfolioPaths(site), 'unknown-address']) {
    for (const width of [375, 1280]) {
      test(`${site}: "/${path}" meets WCAG 2.2 AA at ${width} px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(at(site, path));
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(violations).toEqual([]);
      });
    }
  }
}

/** Presses Tab until the focus is on the element with this name. */
async function tabTo(page: Page, browserName: string, name: string) {
  // Safari skips links unless Option is pressed. This is a setting of macOS.
  const key = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  const target = page.getByRole('main').getByRole(/preview/.test(name) ? 'button' : 'link', { name });
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press(key);
    if (await target.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error(`Tab doesn't reach "${name}"`);
}

test('tile, preview button and mock app button work with the keyboard', async ({ page, browserName }) => {
  await page.goto(at('full'));
  const video = page.locator('video');
  await tabTo(page, browserName, 'Play preview: Zoo tickets & tours');
  await page.keyboard.press('Enter');
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);

  await tabTo(page, browserName, 'Zoo tickets & tours');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(at('full', 'portfolios/zoo-tickets/'));

  await tabTo(page, browserName, 'Open the mock app');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(at('full', 'portfolios/zoo-tickets/demo/'));
});
