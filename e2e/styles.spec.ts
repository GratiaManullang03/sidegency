import { expect, test } from '@playwright/test';
import { COPY } from '../src/data/medieval/copy';
import { ERROR_CODES } from '../src/data/errors';
import { MEDIEVAL_ERRORS } from '../src/data/medieval/errors';
import { CASSETTE, errorPath, MEDIEVAL } from './paths';
import { horizontalOverflow, MIN_TARGET_PX, VIEWPORTS } from './viewports';

const LOST = '/no/such-page';

for (const [width, height] of [
  [390, 844],
  [1440, 900],
] as const) {
  test.describe(`one address for both styles at ${width}px`, () => {
    test.use({ viewport: { width, height } });

    test('switches there and back, and remembers the choice', async ({ page }) => {
      await page.goto(CASSETTE);
      await page.locator('#nav .style-switch').click();
      await expect(page.locator('h1')).toContainText(COPY.en.heroLine1);
      await expect(page).toHaveURL('/');
      await page.reload();
      await expect(page.locator('h1')).toContainText(COPY.en.heroLine1);
      await expect(page).toHaveURL('/');

      await page.locator('.top .style-switch').click();
      await expect(page.locator('#hero')).toBeVisible();
      await expect(page).toHaveURL('/');
      await page.reload();
      await expect(page.locator('#hero')).toBeVisible();
    });

    test('the 404 page follows the style and keeps the address', async ({ page }) => {
      await page.goto(MEDIEVAL);
      await expect(page).toHaveURL('/');
      const response = await page.goto(LOST);
      expect(response?.status()).toBe(404);
      await expect(page.locator('h1')).toContainText(COPY.en.error404Title);
      await expect(page).toHaveURL(LOST);

      await page.locator('.top .style-switch').click();
      await expect(page.locator('.err-code')).toBeVisible();
      await expect(page).toHaveURL(LOST);
      await page.locator('nav .style-switch').click();
      await expect(page.locator('h1')).toContainText(COPY.en.error404Title);
      await expect(page).toHaveURL(LOST);

      await page.locator('.lost .btn').click();
      await expect(page.locator('h1')).toContainText(COPY.en.heroLine1);
      await expect(page).toHaveURL('/');
    });
  });
}

test('a link can ask for a style and a section', async ({ page }) => {
  await page.goto('/?style=medieval&from=ad#bundles');
  await expect(page.locator('#bundles')).toBeInViewport();
  await expect(page).toHaveURL('/?from=ad#bundles');
});

test('a new visitor gets the cassette 404', async ({ page }) => {
  await page.goto(LOST);
  await expect(page.locator('.err-code')).toBeVisible();
});

for (const code of ERROR_CODES) {
  test(`the ${code} page follows the style`, async ({ page }) => {
    await page.goto(errorPath(code, 'cassette'));
    await expect(page.locator('.err-code')).toHaveText(code);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    const address = page.url();
    await page.locator('nav .style-switch').click();
    await expect(page.locator('h1')).toContainText(COPY.en[MEDIEVAL_ERRORS[code].title]);
    await expect(page).toHaveURL(address);
  });
}

test('"try again" loads the same address', async ({ page }) => {
  await page.goto(errorPath('500', 'medieval'));
  const again = page.waitForEvent('load');
  await page.locator('.lost .btn').click();
  await again;
  await expect(page.locator('h1')).toContainText('500');
});

for (const [width, height] of VIEWPORTS) {
  for (const locale of ['en-US', 'id-ID']) {
    test.describe(`error pages ${width}x${height} ${locale}`, () => {
      test.use({ viewport: { width, height }, locale });

      test('fit, with whole touch targets', async ({ browser, baseURL }) => {
        for (const style of ['cassette', 'medieval'] as const) {
          // a fresh visitor per style, so no remembered choice gets in the way
          const context = await browser.newContext({
            viewport: { width, height },
            locale,
            reducedMotion: 'reduce',
            ...(baseURL && { baseURL }),
          });
          const page = await context.newPage();
          for (const code of ERROR_CODES) {
            await page.goto(errorPath(code, style));
            await page.evaluate(() => document.fonts.ready);
            const name = `${style} ${code}`;
            expect(await horizontalOverflow(page), name).toBeLessThanOrEqual(0);
            const action = page.locator('.lost .btn, .err-act .btn');
            await expect(action, name).toBeInViewport({ ratio: 1 });
            const targets = page.locator('.style-switch, .lang button, main .btn, .lost .link');
            for (const target of await targets.filter({ visible: true }).all()) {
              const box = await target.boundingBox();
              expect.soft(box?.height ?? 0, name).toBeGreaterThanOrEqual(MIN_TARGET_PX);
              expect.soft(box?.width ?? 0, name).toBeGreaterThanOrEqual(MIN_TARGET_PX);
            }
            await page.screenshot({
              path: `test-results/screens/${style}-${code}-${locale}-${width}x${height}.png`,
            });
          }
          await context.close();
        }
      });
    });
  }
}
