import { expect, test } from '@playwright/test';
import { CASSETTE } from './paths';
import { horizontalOverflow, MIN_TARGET_PX, VIEWPORTS } from './viewports';

/** Touch targets that CODE_PRINCIPLES.md §8.4 names, checked wherever they are shown. */
const TOUCH_TARGETS = ['#knob', '#bg', '.fi button', 'footer .social', '#nav .style-switch'];

for (const [width, height] of VIEWPORTS) {
  test.describe(`${width}x${height}`, () => {
    test.use({ viewport: { width, height } });

    test('home: no sideways scroll, nav and hero CTA visible', async ({ page }) => {
      await page.goto(CASSETTE);
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

      // below xl the burger replaces the full nav
      await expect(page.locator('#bg, #nav .cta').filter({ visible: true })).toHaveCount(1);
      // the nav is fixed, so what sticks out of it does not make the page wider
      const navEnds = await page
        .locator('#nav > *')
        .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().right));
      expect(Math.max(...navEnds)).toBeLessThanOrEqual(width - 8);
      await expect(page.locator('#hero .hx-cta .btn')).toBeVisible();
      await page.locator('#hero .hx-cta .btn').scrollIntoViewIfNeeded();
      await expect(page.locator('#hero .hx-cta .btn')).toBeInViewport();

      for (const selector of TOUCH_TARGETS) {
        for (const box of await page.locator(selector).evaluateAll((els) =>
          els
            .filter((el) => el.getClientRects().length > 0)
            .map((el) => {
              const r = el.getBoundingClientRect();
              return { w: r.width, h: r.height, text: el.textContent?.trim() ?? '' };
            }),
        )) {
          expect
            .soft(box.w, `${selector} "${box.text}" width`)
            .toBeGreaterThanOrEqual(MIN_TARGET_PX);
          expect
            .soft(box.h, `${selector} "${box.text}" height`)
            .toBeGreaterThanOrEqual(MIN_TARGET_PX);
        }
      }

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: `test-results/screens/${width}x${height}.png`,
        fullPage: true,
      });
    });

    test('404: no sideways scroll, nav and way back visible', async ({ page }) => {
      await page.goto('/404');
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      await expect(page.locator('nav')).toBeVisible();
      await expect(page.locator('.err-act .btn')).toBeInViewport();
      await page.screenshot({
        path: `test-results/screens/404-${width}x${height}.png`,
        fullPage: true,
      });
    });
  });
}

for (const [width, height] of [
  [320, 640],
  [667, 375],
  [768, 1024],
] as const) {
  test.describe(`menu open at ${width}x${height}`, () => {
    test.use({ viewport: { width, height } });

    test('every menu link is a whole touch target on screen', async ({ page }) => {
      await page.goto(CASSETTE);
      await page.locator('#bg').click();
      for (const link of await page.locator('#menu a').all()) {
        await expect(link).toBeInViewport({ ratio: 1 });
        const box = await link.boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(MIN_TARGET_PX);
      }
      await page.screenshot({ path: `test-results/screens/menu-${width}x${height}.png` });
    });
  });
}
