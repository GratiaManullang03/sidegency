import { expect, test } from '@playwright/test';
import { SECTION_IDS } from '../src/data/nav';
import { CASSETTE } from './paths';

test.use({ javaScriptEnabled: false });

test.describe('without JavaScript', () => {
  test('the page reads in full', async ({ page }) => {
    await page.goto(CASSETTE);
    await expect(page.locator('html')).toHaveClass(/\bno-js\b/);
    await expect(page.locator('#pre')).toBeHidden();
    await expect(page.locator('h1')).toHaveCount(1);
    for (const id of SECTION_IDS) await expect(page.locator(`#${id}`)).toBeAttached();

    // nothing covers the hero: its button is the topmost element at its own centre
    const cta = page.locator('#hero .hx-cta .btn');
    await expect(cta).toBeVisible();
    const box = await cta.boundingBox();
    if (!box) throw new Error('hero CTA has no box');
    const topmost = await page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.closest('.btn') !== null,
      { x: box.x + box.width / 2, y: box.y + box.height / 2 },
    );
    expect(topmost).toBe(true);
  });

  test('every FAQ answer is visible', async ({ page }) => {
    await page.goto(CASSETTE);
    const answers = page.locator('#faq .fa2');
    expect(await answers.count()).toBeGreaterThan(0);
    for (const answer of await answers.all()) {
      await answer.scrollIntoViewIfNeeded();
      await expect(answer).toBeVisible();
      expect((await answer.boundingBox())?.height ?? 0).toBeGreaterThan(20);
    }
  });

  test('anchor links jump to their sections', async ({ page }) => {
    await page.goto(CASSETTE);
    await page.locator('#hero .hx-cta .btn').click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.locator('#contact')).toBeInViewport();

    await page.goto(CASSETTE);
    await page.locator('footer a[href="#work"]').click();
    await expect(page).toHaveURL(/#work$/);
    await expect(page.locator('#work')).toBeInViewport();
  });

  test('the contact form falls back to the browser', async ({ page }) => {
    await page.goto(CASSETTE);
    const form = page.locator('#f');
    await expect(form).toHaveAttribute('action', /.+/);
    for (const id of ['fn', 'fe', 'fp', 'fm']) {
      await expect(page.locator(`#${id}`)).toHaveAttribute('required', '');
    }
  });

  test('404 shows its way back', async ({ page }) => {
    await page.goto('/404');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.err-act .btn')).toBeVisible();
  });
});
