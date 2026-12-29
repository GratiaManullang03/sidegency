import { expect, test } from '@playwright/test';
import { CASSETTE, MEDIEVAL } from './paths';

// Absolute URLs point at the production `site`; the checks below fetch their path from the
// preview server instead, so they test the files this build ships.
const pathOf = (url: string): string => new URL(url).pathname;

test.describe('cassette page metadata', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(CASSETTE);
  });

  test('has one h1, a title and a description', async ({ page }) => {
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(/SideGency/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^.{50,}$/);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test('has an absolute canonical that matches og:url', async ({ page }) => {
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toMatch(/^https?:\/\//);
    expect(pathOf(canonical ?? '')).toBe('/');
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      'content',
      canonical ?? '',
    );
  });

  test('has Open Graph and Twitter tags with a reachable 1200×630 og:image', async ({
    page,
    request,
  }) => {
    for (const property of ['og:title', 'og:description', 'og:type']) {
      await expect(page.locator(`meta[property="${property}"]`)).toHaveAttribute('content', /\S/);
    }
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
      'content',
      '1200',
    );
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute(
      'content',
      '630',
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );

    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(ogImage).toMatch(/^https?:\/\//);
    const response = await request.get(pathOf(ogImage ?? ''));
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
  });

  test('preloads the Archivo file the stylesheet uses', async ({ page }) => {
    const href = await page.locator('link[rel="preload"][as="font"]').getAttribute('href');
    expect(href).toMatch(/archivo-latin-wdth-normal.*\.woff2$/);
    const fontFaceUrls = await page.evaluate(() =>
      [...document.styleSheets].flatMap((sheet) =>
        [...sheet.cssRules]
          .filter((rule) => rule instanceof CSSFontFaceRule)
          .map((rule) => rule.style.getPropertyValue('src')),
      ),
    );
    expect(fontFaceUrls.some((src) => src.includes(`url("${href}")`))).toBe(true);
  });

  test('has Organization and WebSite structured data without placeholder sameAs', async ({
    page,
  }) => {
    const json = await page.locator('script[type="application/ld+json"]').textContent();
    const data: { '@graph': Array<Record<string, unknown>> } = JSON.parse(json ?? '{}');
    const types = data['@graph'].map((node) => node['@type']);
    expect(types).toEqual(['Organization', 'WebSite']);
    for (const node of data['@graph']) expect(node).not.toHaveProperty('sameAs');
  });
});

test('the medieval page names the shared public address', async ({ page }) => {
  await page.goto(MEDIEVAL);
  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
  expect(pathOf(canonical ?? '')).toBe('/');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test('404 page is noindex and has no canonical', async ({ page }) => {
  await page.goto('/404');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('h1')).toHaveCount(1);
});

test('robots.txt allows crawling and points at the sitemap', async ({ request }) => {
  const body = await (await request.get('/robots.txt')).text();
  expect(body).toContain('User-agent: *');
  expect(body).toContain('Allow: /');
  expect(body).toMatch(/^Sitemap: https?:\/\/\S+\/sitemap-index\.xml$/m);
});

test('sitemap lists the one public address', async ({ request }) => {
  const index = await (await request.get('/sitemap-index.xml')).text();
  const sitemaps = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc = '']) => loc);
  expect(sitemaps.length).toBeGreaterThan(0);

  const pages: string[] = [];
  for (const sitemap of sitemaps) {
    const body = await (await request.get(pathOf(sitemap))).text();
    pages.push(...[...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc = '']) => loc));
  }
  expect(pages.map(pathOf)).toEqual(['/']);
});
