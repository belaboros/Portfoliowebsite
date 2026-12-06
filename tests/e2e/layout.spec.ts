import { expect, test } from '@playwright/test';
import { at, portfolioPaths } from './sites.ts';

// AC16
for (const site of ['full', 'real'] as const) {
  for (const width of [375, 768, 1280]) {
    test(`${site}: no horizontal scrolling at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const path of ['', ...portfolioPaths(site)]) {
        const response = await page.goto(at(site, path));
        expect(response?.status(), `/${path}`).toBe(200);
        const overflow = await page.evaluate(() => {
          const wide = [...document.querySelectorAll('body *:not(.visually-hidden)')]
            .filter((element) => element.getBoundingClientRect().right > innerWidth + 1)
            .map((element) => element.outerHTML.slice(0, 80));
          return { wide, scrolls: document.documentElement.scrollWidth > document.documentElement.clientWidth };
        });
        expect(overflow, `/${path}`).toEqual({ wide: [], scrolls: false });
      }
    });
  }
}
