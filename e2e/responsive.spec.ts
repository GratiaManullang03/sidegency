import { expect, test, type Page } from '@playwright/test';

// The responsive matrix from CODE_PRINCIPLES.md §8.1.
const VIEWPORTS = [
  [320, 640],
  [375, 667],
  [390, 844],
  [414, 896],
  [667, 375],
  [768, 1024],
  [820, 1180],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
] as const;

/** Touch targets that CODE_PRINCIPLES.md §8.4 names, checked wherever they are shown. */
const TOUCH_TARGETS = ['#knob', '#bg', '.fi button', 'footer .social'];
const MIN_TARGET_PX = 44;

const horizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

for (const [width, height] of VIEWPORTS) {
  test.describe(`${width}x${height}`, () => {
    test.use({ viewport: { width, height } });

    test('home: no sideways scroll, nav and hero CTA visible', async ({ page }) => {
      await page.goto('/');
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

      // below xl the burger replaces the full nav
      await expect(page.locator('#bg, #nav .cta').filter({ visible: true })).toHaveCount(1);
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
      await page.goto('/');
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
