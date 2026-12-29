import { expect, test, type Page } from '@playwright/test';
import { CASSETTE } from './paths';

/** Outline or box-shadow drawn on the focused element: what makes focus visible here. */
const focusMark = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (!(el instanceof HTMLElement)) return 'none';
    const style = getComputedStyle(el);
    const outline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0;
    return outline ? 'outline' : style.boxShadow;
  });

test.describe('keyboard on desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('Tab reaches the form and every stop shows focus', async ({ page }) => {
    await page.goto(CASSETTE);
    const MAX_PRESSES = 120;
    let presses = 0;
    while (presses < MAX_PRESSES) {
      await page.keyboard.press('Tab');
      presses++;
      const label = await page.evaluate(() => {
        const el = document.activeElement;
        return el ? `${el.tagName.toLowerCase()}#${el.id}` : 'none';
      });
      expect
        .soft(await focusMark(page), `focus mark on stop ${presses}: ${label}`)
        .not.toBe('none');
      if (label === 'input#fn') break;
    }
    expect(presses).toBeLessThan(MAX_PRESSES);
  });

  test('the seam knob answers arrows, Home and End', async ({ page }) => {
    await page.goto(CASSETTE);
    const knob = page.locator('#knob');
    await knob.focus();
    const start = Number(await knob.getAttribute('aria-valuenow'));
    await page.keyboard.press('ArrowLeft');
    expect(Number(await knob.getAttribute('aria-valuenow'))).toBeLessThan(start);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    expect(Number(await knob.getAttribute('aria-valuenow'))).toBeGreaterThan(start);
    await page.keyboard.press('Home');
    await expect(knob).toHaveAttribute(
      'aria-valuenow',
      (await knob.getAttribute('aria-valuemin')) ?? '',
    );
    await page.keyboard.press('End');
    await expect(knob).toHaveAttribute(
      'aria-valuenow',
      (await knob.getAttribute('aria-valuemax')) ?? '',
    );
    await expect(knob).toHaveAttribute('aria-valuetext', /Side/);
  });

  test('FAQ opens from the keyboard', async ({ page }) => {
    await page.goto(CASSETTE);
    const question = page.locator('#faq .fi button').first();
    await question.focus();
    await page.keyboard.press('Enter');
    await expect(question).toHaveAttribute('aria-expanded', 'true');
    const answer = page.locator(`#${await question.getAttribute('aria-controls')}`);
    await expect(answer).toBeVisible();
  });

  test('empty submit shows four errors tied to their fields', async ({ page }) => {
    await page.goto(CASSETTE);
    await page.locator('#f button[type="submit"]').click();
    for (const id of ['fn', 'fe', 'fp', 'fm']) {
      const control = page.locator(`#${id}`);
      await expect(control).toHaveAttribute('aria-invalid', 'true');
      await expect(control).toHaveAttribute('aria-describedby', `${id}-er`);
      await expect(page.locator(`#${id}-er`)).toBeVisible();
    }
    await expect(page.locator('#f .fld.bad')).toHaveCount(4);
    await expect(page.locator('#fn')).toBeFocused();
  });

  test('one h1 and no skipped heading levels', async ({ page }) => {
    for (const path of [CASSETTE, '/404']) {
      await page.goto(path);
      const levels = await page
        .locator('h1, h2, h3, h4, h5, h6')
        .evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
      expect(
        levels.filter((l) => l === 1),
        path,
      ).toHaveLength(1);
      levels.reduce((prev, level) => {
        expect(level - prev, `${path} heading jump`).toBeLessThanOrEqual(1);
        return level;
      });
    }
  });
});

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('Escape closes the menu and returns focus to the burger', async ({ page }) => {
    await page.goto(CASSETTE);
    const burger = page.locator('#bg');
    await burger.focus();
    await page.keyboard.press('Enter');
    await expect(burger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#menu')).toBeVisible();

    // focus stays inside the nav and the menu while it is open
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => !!document.activeElement?.closest('#nav, #menu'));
      expect(inside).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(burger).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#menu')).toBeHidden();
    await expect(burger).toBeFocused();
  });

  test('a menu link closes the menu and lands on its section', async ({ page }) => {
    await page.goto(CASSETTE);
    await page.locator('#bg').click();
    await page.locator('#menu a[href="#faq"]').click();
    await expect(page.locator('#menu')).toBeHidden();
    await expect(page.locator('#faq')).toBeInViewport();
  });
});

test.describe('reduced motion', () => {
  test('no preloader, no running animation', async ({ page }) => {
    await page.goto(CASSETTE);
    await expect(page.locator('html')).toHaveClass(/\bnm\b/);
    await expect(page.locator('#pre')).toBeHidden();
    // poll: reduced motion keeps 0.01ms transitions, and a busy runner can catch one mid-frame
    // right after load; a real loop never settles and still fails here
    await expect
      .poll(() =>
        page.evaluate(() =>
          document
            .getAnimations()
            .filter((a) => a.playState === 'running')
            .map((a) => (a.effect as KeyframeEffect | null)?.target?.toString() ?? '?'),
        ),
      )
      .toEqual([]);
    // the kinetic heading is already in its final state
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await expect(page.locator('#ch')).toBeVisible();
  });
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the preloader plays and hands the page back', async ({ page }) => {
    await page.goto(CASSETTE);
    await expect(page.locator('html')).not.toHaveClass(/\bnm\b/);
    await expect(page.locator('#pre')).toBeHidden({ timeout: 10_000 });
    await expect(page.locator('#hero .hx-cta .btn')).toBeVisible();
  });
});
