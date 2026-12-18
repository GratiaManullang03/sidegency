// Builds public/og.png (1200×630), the share card behind og:image and twitter:image.
// Run by hand after changing the brand copy or palette, then commit the PNG:
//   node tools/og-image.ts                 (Node 24 strips the types itself)
//   node tools/og-image.ts --html out.html (also writes the template, e.g. for a design lint)
// The template is the cassette split from the hero and favicon: Side A navy on the left,
// Side B sand on the right, the saffron seam between them, and the brand on a tape label.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from '@playwright/test';
import { PALETTE } from '../src/lib/palette.ts';
import { SITE } from '../src/data/site.ts';

const OG_WIDTH_PX = 1200;
const OG_HEIGHT_PX = 630;
const OUTPUT = new URL('../public/og.png', import.meta.url);

const require = createRequire(import.meta.url);

/** Fonts are inlined so the screenshot never waits on (or silently falls back from) a request. */
function fontDataUri(specifier: string): string {
  const bytes = readFileSync(require.resolve(specifier));
  return `data:font/woff2;base64,${bytes.toString('base64')}`;
}

const ARCHIVO = fontDataUri('@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2');
const MONO_400 = fontDataUri('@fontsource/space-mono/files/space-mono-latin-400-normal.woff2');
const MONO_700 = fontDataUri('@fontsource/space-mono/files/space-mono-latin-700-normal.woff2');

/** `aSurface` → `--a-surface`, the same names tokens.css uses. */
const paletteTokens = Object.entries(PALETTE)
  .map(([name, hex]) => `--${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}: ${hex};`)
  .join('\n');

const css = `/* Hallmark · component: og share card · genre: editorial · theme: SideGency brand (locked, CODE_PRINCIPLES §6) · states: n/a (static image) · contrast: pass · v2.0.0 */
/* critique: one idea, the tape split in two; the tagline is the art, the label carries the name and the one line */
/* waive 9 (54, 67): Space Mono uppercase tracked labels are SideGency identity, brand locked (§6.2) */
/* waive 12, 13, 14: a fixed 1200×630 image, not a page; no fold, no container, no actions */
/* sweep: sloplint static 1 FAIL (67, waived above: brand locked) · render tier: Playwright screenshot reviewed · finish-review: in-thread, 3 fixed (type overflow, stub line, off-scale gaps) */
@font-face { font-family: 'Archivo Variable'; font-weight: 100 900; font-stretch: 62% 125%; src: url(${ARCHIVO}) format('woff2'); }
@font-face { font-family: 'Space Mono'; font-weight: 400; src: url(${MONO_400}) format('woff2'); }
@font-face { font-family: 'Space Mono'; font-weight: 700; src: url(${MONO_700}) format('woff2'); }
:root {
  ${paletteTokens}
  --d: 'Archivo Variable', sans-serif;
  --m: 'Space Mono', monospace;
  --bw: 4px;
}
* { box-sizing: border-box; margin: 0; }
html, body { overflow-x: clip; }
body { width: ${OG_WIDTH_PX}px; height: ${OG_HEIGHT_PX}px; background: var(--a-bg); }
.og { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); height: 100%; overflow: hidden; }
.side { padding: 56px 64px; display: flex; flex-direction: column; gap: 16px; }
.a {
  background-color: var(--a-bg);
  background-image:
    linear-gradient(color-mix(in srgb, var(--a-text) 6%, transparent) 1px, transparent 1px),
    linear-gradient(90deg, color-mix(in srgb, var(--a-text) 6%, transparent) 1px, transparent 1px);
  background-size: 56px 56px;
  color: var(--a-text);
}
.b {
  background-color: var(--b-sand);
  background-image: radial-gradient(color-mix(in srgb, var(--b-charcoal) 16%, transparent) 1.4px, transparent 1.6px);
  background-size: 16px 16px;
  color: var(--b-charcoal);
  padding-left: 88px;
}
.lbl { font: 700 22px/1 var(--m); text-transform: uppercase; letter-spacing: 0.12em; }
.lbl span { display: inline-block; padding: 8px 12px; border: var(--bw) solid currentColor; }
.a .lbl { color: var(--a-accent); }
.b .lbl { color: var(--b-teal); }
.big {
  font-family: var(--d);
  font-weight: 900;
  font-stretch: 125%;
  font-size: 96px;
  line-height: 0.86;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  overflow-wrap: break-word;
  min-width: 0;
}
.a .big { color: var(--a-accent); }
.b .big { color: var(--b-terracotta); }
.seam {
  position: absolute; top: 0; bottom: 0; left: calc(50% - 14px); width: 28px;
  background: var(--b-saffron);
  border-inline: var(--bw) solid var(--b-charcoal);
}
.knob {
  position: absolute; top: 150px; left: 50%; width: 64px; height: 64px; translate: -50% 0;
  display: flex; align-items: center; justify-content: center; gap: 8px;
  background: var(--b-saffron);
  border: var(--bw) solid var(--b-charcoal);
  box-shadow: 6px 6px 0 var(--b-charcoal);
}
.knob i { width: 4px; height: 26px; background: var(--b-charcoal); }
.tape {
  position: absolute; left: 50%; bottom: 60px; translate: -50% 0; width: 820px;
  display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 8px 28px;
  padding: 24px 32px;
  background: var(--b-sand);
  color: var(--b-charcoal);
  border: var(--bw) solid var(--b-charcoal);
  box-shadow: 12px 12px 0 var(--b-saffron);
}
.mark {
  font-family: var(--d); font-weight: 900; font-stretch: 112%; font-size: 64px; line-height: 1;
  letter-spacing: -0.03em; text-align: center;
}
.mark b { color: var(--b-saffron); -webkit-text-stroke: 2px var(--b-charcoal); font-weight: inherit; }
.line { grid-column: 1 / -1; font: 400 19px/1.35 var(--m); text-align: center; }
.reel {
  width: 52px; height: 52px; border-radius: 50%;
  border: 7px solid var(--b-charcoal);
  background: repeating-conic-gradient(var(--b-charcoal) 0 20deg, transparent 20deg 90deg);
}`;

/** The display words come from the tagline: "Side A builds it. Side B sells it." */
const html = `<!doctype html>
<html lang="${SITE.locale}">
<head><meta charset="utf-8"><title>${SITE.name} share card</title>
<meta name="description" content="${SITE.ogDescription}">
<style>${css}</style></head>
<body>
<main class="og">
  <section class="side a"><p class="lbl"><span>Side A</span></p><p class="big">Builds<br>it.</p></section>
  <section class="side b"><p class="lbl"><span>Side B</span></p><p class="big">Sells<br>it.</p></section>
  <div class="seam" aria-hidden="true"><span class="knob"><i></i><i></i><i></i></span></div>
  <div class="tape">
    <span class="reel" aria-hidden="true"></span>
    <h1 class="mark">Side<b>G</b>ency</h1>
    <span class="reel" aria-hidden="true"></span>
    <p class="line">${SITE.ogDescription}</p>
  </div>
</main>
</body>
</html>`;

const htmlFlag = process.argv.indexOf('--html');
const htmlOut = htmlFlag === -1 ? undefined : process.argv[htmlFlag + 1];
if (htmlOut) writeFileSync(htmlOut, html);

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: OG_WIDTH_PX, height: OG_HEIGHT_PX } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: OUTPUT.pathname, type: 'png' });
} finally {
  await browser.close();
}
console.info(`og image written to ${OUTPUT.pathname}`);
