import { expect, test } from '@playwright/test';

for (const path of ['/', '/404']) {
  test(`${path} loads with a title`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/SideGency/);
  });
}
