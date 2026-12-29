import { expect, test } from '@playwright/test';
import { CASSETTE, MEDIEVAL } from './paths';

for (const path of [CASSETTE, MEDIEVAL, '/404']) {
  test(`${path} loads with a title`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/SideGency/);
  });
}
