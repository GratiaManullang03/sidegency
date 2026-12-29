// Entry of the medieval page: creates the context, wires the sections in page order, then loads
// the 3D scenes. Without motion (reduced motion or no WebGL2) every section stays still.
import { runSafely } from '../core/run-safely';
import { createMedievalContext, type MedievalContext } from './core/context';
import { pageLoaded, painted, whenIdle } from './core/idle';
import { preferredLang } from './core/language';
import { createKit } from './gl/kit';
import { createPointer } from './gl/pointer';
import { initAnchors } from './sections/anchors';
import { initBundles } from './sections/bundles';
import { initChat } from './sections/chat';
import { initHeader } from './sections/header';
import { initMedievalHeadings } from './sections/headings';
import { initMedievalHero, type Hero } from './sections/hero';
import { initLanguageSwitch } from './sections/language-switch';
import { initLetter } from './sections/letter';
import { initLoom } from './sections/loom';
import { initNeedle } from './sections/needle';
import { initRooms } from './sections/rooms';
import { initSampleApp } from './sections/sample-app';
import { initSides } from './sections/sides';
import { initTrade } from './sections/trade';
import { initWayOut } from './sections/way-out';

const ctx = createMedievalContext();
ctx.language.set(preferredLang());
// measuring and pinning the sections takes a moment; the headline should not wait for it
await painted();

const header = initHeader(ctx);
initAnchors(ctx, header.closeMenu);
initLanguageSwitch(ctx);
const hero = initMedievalHero(ctx, header);

// Order follows the page.
const SECTIONS: readonly (readonly [name: string, init: (ctx: MedievalContext) => void])[] = [
  ['headings', initMedievalHeadings],
  ['sides', (context) => initSides(context, header)],
  ['loom', initLoom],
  ['sample app', initSampleApp],
  ['chat', initChat],
  ['trade', initTrade],
  ['bundles', initBundles],
  ['letter', initLetter],
  ['way out', initWayOut],
  ['rooms', initRooms],
  ['needle', initNeedle],
];
for (const [name, init] of SECTIONS) runSafely(name, () => init(ctx));

// a new language changes the height of the text above the pinned rooms
ctx.language.onChange(() => ctx.ScrollTrigger.refresh());
void document.fonts.ready.then(() => ctx.ScrollTrigger.refresh());

async function startScenes(context: MedievalContext, firstScene: Hero): Promise<void> {
  if (!context.motion) return;
  // the headline and the still castle come first
  await pageLoaded();
  await whenIdle();
  const kit = await createKit(context.motion.engine);
  const tools = { kit, pointer: createPointer() };
  firstScene.start(tools);
  context.scenes.start(tools);
}

startScenes(ctx, hero).catch((error: unknown) => {
  // the page stays readable on its plain backgrounds
  if (import.meta.env.DEV) console.error('[medieval] 3D is off:', error);
});
