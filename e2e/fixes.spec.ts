// Situations that once went wrong. Each test names what the visitor saw.
import { expect, test } from '@playwright/test';
import { COPY } from '../src/data/medieval/copy';
import { CASSETTE, errorPath, MEDIEVAL } from './paths';

const MEDIEVAL_TITLE = COPY.en.heroLine1;

test('the message under the cassette form can be closed to write again', async ({ page }) => {
  await page.goto(CASSETTE);
  await page.locator('#f [name=name]').fill('Test');
  await page.locator('#f [name=email]').fill('test@example.com');
  await page.locator('#f [name=type]').selectOption({ index: 1 });
  await page.locator('#f [name=message]').fill('Testing the form of this page.');
  await page.locator('#f button[type=submit]').click();
  await expect(page.locator('#ok')).toBeVisible();
  await page.locator('#ok button').click();
  await expect(page.locator('#ok')).toBeHidden();
  await expect(page.locator('#f [name=name]')).toBeFocused();
});

test('a host that answers everything with the 404 file does not start a redirect loop', async ({
  page,
}) => {
  await page.goto(MEDIEVAL);
  const lostFile = await (await page.request.get(errorPath('404', 'cassette'))).text();
  let documents = 0;
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    documents++;
    return route.fulfill({ status: 404, contentType: 'text/html', body: lostFile });
  });
  await page.goto('/no/such-page');
  await expect(page.locator('.err-code')).toBeVisible();
  await expect(page).toHaveURL('/no/such-page');
  expect(documents).toBe(2);
});

test('the style switch works while the browser blocks storage', async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage']) {
      Object.defineProperty(window, name, {
        get: () => {
          throw new DOMException('blocked', 'SecurityError');
        },
      });
    }
  });
  await page.goto(CASSETTE);
  await page.locator('#nav .style-switch').click();
  await expect(page.locator('h1')).toContainText(MEDIEVAL_TITLE);
  await page.locator('.top .style-switch').click();
  await expect(page.locator('#hero')).toBeVisible();
});

test('the switch works on an error page opened as its own file', async ({ page }) => {
  await page.goto(errorPath('404', 'medieval'));
  await page.locator('.top .style-switch').click();
  await expect(page.locator('.err-code')).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the switch on an error page opens the other style', async ({ page }) => {
    await page.goto(errorPath('500', 'cassette'));
    await page.locator('nav .style-switch').click();
    await expect(page.locator('h1')).toContainText('500');
    await expect(page.locator('.lost')).toBeVisible();
  });
});

test('"try again" on the cassette error page loads the same address', async ({ page }) => {
  await page.goto(errorPath('500', 'cassette'));
  const again = page.waitForEvent('load');
  await page.locator('.err-act a.btn').first().click();
  await again;
  await expect(page.locator('.err-code')).toHaveText('500');
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('a link to #contact ends at the form, behind all pinned sections', async ({ page }) => {
    await page.goto(`${CASSETTE}#contact`);
    const top = () => page.locator('#contact').evaluate((node) => node.getBoundingClientRect().top);
    await expect.poll(top, { timeout: 10_000 }).toBeLessThan(120);
    expect(await top()).toBeGreaterThan(-120);
  });

  for (const [height, pinned] of [
    [450, 0],
    [800, 2],
  ] as const) {
    test(`a screen ${height}px high pins ${pinned} of the tall cassette sections`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1100, height });
      await page.goto(CASSETTE);
      await expect(page.locator('.pin-spacer:has(#flip)')).toHaveCount(1);
      await expect(page.locator('.pin-spacer:has(#tA), .pin-spacer:has(#proc)')).toHaveCount(
        pinned,
      );
    });
  }

  test('the 3D castle comes back after the browser took the graphics context away', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        ...args: never[]
      ) {
        const context: unknown = Reflect.apply(original, this, args);
        if (context instanceof WebGL2RenderingContext) Object.assign(window, { sharedGl: context });
        return context;
      } as typeof original;
    });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(MEDIEVAL);
    await expect(page.locator('.stage')).toHaveClass(/\bgl\b/, { timeout: 30_000 });
    await page.evaluate(async () => {
      const { sharedGl } = window as unknown as { sharedGl: WebGL2RenderingContext };
      const extension = sharedGl.getExtension('WEBGL_lose_context');
      extension?.loseContext();
      await new Promise((resolve) => setTimeout(resolve, 300));
      const world = document.querySelector<HTMLCanvasElement>('.world');
      world?.getContext('2d')?.clearRect(0, 0, world.width, world.height);
      extension?.restoreContext();
    });
    const paintedPixels = () =>
      page.locator('.world').evaluate((node) => {
        const world = node as HTMLCanvasElement;
        const data = world.getContext('2d')?.getImageData(0, 0, world.width, world.height).data;
        return data ? data.filter((value, i) => i % 4 === 3 && value > 200).length : 0;
      });
    await expect.poll(paintedPixels, { timeout: 30_000 }).toBeGreaterThan(100_000);
    expect(errors).toEqual([]);
  });
});
