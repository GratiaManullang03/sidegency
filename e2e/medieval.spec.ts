import { expect, test, type Page } from '@playwright/test';
import { CHAT } from '../src/data/medieval/chat';
import { COPY } from '../src/data/medieval/copy';
import { MEDIEVAL_SECTION_IDS } from '../src/data/medieval/nav';
import { CASSETTE, MEDIEVAL } from './paths';
import { horizontalOverflow, MIN_TARGET_PX, VIEWPORTS } from './viewports';

const LANGUAGES = [
  ['en', 'en-US'],
  ['id', 'id-ID'],
] as const;

/** Text cut off by the page or by a container that hides its overflow. */
const cutOffText = (page: Page) =>
  page.evaluate(() => {
    const cut: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>('h1 span, h2, h3, p, a, button, li')) {
      if (!el.getClientRects().length || el.closest('.sr, .skip')) continue;
      const range = document.createRange();
      range.selectNodeContents(el);
      const text = range.getBoundingClientRect();
      let left = 0;
      let right = innerWidth;
      let bottom = Infinity;
      for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) {
        if (!/hidden|clip/.test(getComputedStyle(box).overflow)) continue;
        const edge = box.getBoundingClientRect();
        left = Math.max(left, edge.left);
        right = Math.min(right, edge.right);
        bottom = Math.min(bottom, edge.bottom);
      }
      // the blackletter line box is a little taller than its letters
      const isLine = el.closest('.l') !== null;
      if (text.right > right + 1 || text.left < left - 1 || (!isLine && text.bottom > bottom + 1)) {
        cut.push(el.textContent.trim());
      }
    }
    return cut;
  });

for (const [width, height] of VIEWPORTS) {
  for (const [lang, locale] of LANGUAGES) {
    test.describe(`medieval ${width}x${height} ${lang}`, () => {
      test.use({ viewport: { width, height }, locale });

      test('no sideways scroll, no cut-off text, whole touch targets', async ({ page }) => {
        await page.goto(MEDIEVAL);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await expect(page.locator('h1')).toContainText(COPY[lang].heroLine1);
        await page.evaluate(() => document.fonts.ready);
        expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
        expect(await cutOffText(page)).toEqual([]);

        const targets = page.locator('button, input, select, textarea, .btn, .style-switch, nav a');
        for (const target of await targets.filter({ visible: true }).all()) {
          const box = await target.boundingBox();
          const name = (await target.textContent())?.trim();
          expect.soft(box?.height ?? 0, `${name} height`).toBeGreaterThanOrEqual(MIN_TARGET_PX);
          expect.soft(box?.width ?? 0, `${name} width`).toBeGreaterThanOrEqual(MIN_TARGET_PX);
        }
        await page.screenshot({
          path: `test-results/screens/medieval-${lang}-${width}x${height}.png`,
          fullPage: true,
        });
      });
    });
  }
}

test.describe('switching styles', () => {
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ] as const) {
    test(`goes there and back from the header at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(CASSETTE);
      await page.locator('#nav .style-switch').click();
      await expect(page).toHaveURL(MEDIEVAL);
      await expect(page.locator('h1')).toContainText(COPY.en.heroLine1);
      await page.locator('.top .style-switch').click();
      await expect(page).toHaveURL(CASSETTE);
      await expect(page.locator('#hero')).toBeVisible();
    });
  }
});

test.describe('medieval on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the menu opens, traps focus, closes with Escape', async ({ page }) => {
    await page.goto(MEDIEVAL);
    const burger = page.locator('.burger');
    await burger.click();
    await expect(burger).toHaveAttribute('aria-expanded', 'true');
    for (const link of await page.locator('#menu a, #menu button').all()) {
      await expect(link).toBeInViewport({ ratio: 1 });
    }
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !document.activeElement?.closest('main'))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(burger).toHaveAttribute('aria-expanded', 'false');
    await expect(burger).toBeFocused();
  });

  test('a menu link closes the menu and lands on its section', async ({ page }) => {
    await page.goto(MEDIEVAL);
    await page.locator('.burger').click();
    await page.locator('#menu a[href="#bundles"]').click();
    await expect(page.locator('#menu')).toBeHidden();
    await expect(page.locator('#bundles')).toBeInViewport();
  });
});

test.describe('medieval content', () => {
  test('headings do not skip a level', async ({ page }) => {
    await page.goto(MEDIEVAL);
    const levels = await page
      .locator('h1, h2, h3, h4, h5, h6')
      .evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    levels.reduce((previous, level) => {
      expect(level - previous).toBeLessThanOrEqual(1);
      return level;
    });
  });

  test('the chosen language stays after a reload', async ({ page }) => {
    await page.goto(MEDIEVAL);
    await page.locator('[data-lang="id"]').click();
    await expect(page.locator('h1')).toContainText(COPY.id.heroLine1);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  });

  test('the sample app books a seat and the assistant answers', async ({ page }) => {
    await page.goto(MEDIEVAL);
    await page.locator('.trip button').first().click();
    await expect(page.locator('#tick')).toHaveText(COPY.en.appBooked);
    await page.getByRole('button', { name: CHAT.en.questions.store }).click();
    await expect(page.locator('#log .r').last()).toContainText(CHAT.en.answers.store.text);
  });

  test('the letter names what is missing, then copies', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(MEDIEVAL);
    const copyButton = page.locator('#letter [data-via="copy"]');
    await copyButton.click();
    await expect(page.locator('#err')).toHaveText(COPY.en.letterNoName);
    await expect(page.locator('#f-name')).toBeFocused();
    await page.locator('#f-name').fill('Test Visitor');
    await page.locator('#f-message').fill('A question');
    await page.locator('#f-email').fill('visitor@test.example');
    await copyButton.click();
    await expect(page.locator('#ok')).toHaveText(COPY.en.letterDoneCopy);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Test Visitor');
  });

  test('has its own canonical and is indexable', async ({ page }) => {
    await page.goto(MEDIEVAL);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(new URL(canonical ?? '').pathname).toBe(MEDIEVAL);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });
});

test.describe('medieval without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every section reads and the style switch works', async ({ page }) => {
    await page.goto(MEDIEVAL);
    for (const id of MEDIEVAL_SECTION_IDS) await expect(page.locator(`#${id}`)).toBeVisible();
    for (const heading of await page.locator('h1, h2, h3').all()) {
      await expect(heading).toBeVisible();
    }
    await page.locator('.top .style-switch').click();
    await expect(page).toHaveURL(CASSETTE);
  });
});

test.describe('medieval with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('starts without errors, moving or still', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(MEDIEVAL);
    await expect(page.locator('h1')).toBeVisible();
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await expect(page.locator('#letter')).toBeVisible();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
});
