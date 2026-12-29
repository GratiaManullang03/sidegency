import { createMotionContext, type MotionContext } from './core/context';
import { followHash, wireAnchors } from './core/anchors';
import { initHeadings } from './core/headings';
import { runSafely } from './core/run-safely';
import { initNav } from './sections/nav';
import { initPreloader } from './sections/preloader';
import { initCursor } from './sections/cursor';
import { initProgress } from './sections/progress';
import { initEffects } from './sections/effects';
import { initFooter } from './sections/footer';
import { initHero } from './sections/hero';
import { initTapes } from './sections/tapes';
import { initManifesto } from './sections/manifesto';
import { initTracksA } from './sections/tracks-a';
import { initFlip } from './sections/flip';
import { initTracksB } from './sections/tracks-b';
import { initMixtapes } from './sections/mixtapes';
import { initProcess } from './sections/process';
import { initWork } from './sections/work';
import { initTeam } from './sections/team';
import { initFaq } from './sections/faq';
import { initContact } from './sections/contact';

// Order follows the page: pinned ScrollTriggers must be created top to bottom.
const SECTIONS: readonly (readonly [name: string, init: (ctx: MotionContext) => void])[] = [
  ['cursor', initCursor],
  ['progress', initProgress],
  ['effects', initEffects],
  ['tapes', initTapes],
  ['headings', initHeadings],
  ['manifesto', initManifesto],
  ['tracks-a', initTracksA],
  ['flip', initFlip],
  ['tracks-b', initTracksB],
  ['mixtapes', initMixtapes],
  ['process', initProcess],
  ['work', initWork],
  ['team', initTeam],
  ['faq', initFaq],
  ['contact', initContact],
  ['footer', initFooter],
];

const ctx = createMotionContext();

/**
 * Gives the main thread back between sections while the preloader covers the page, so boot is
 * many short tasks instead of one long one (Lighthouse TBT). Without the preloader (reduced
 * motion) the page is usable at once: boot stays one task, so a tap or key press made during boot
 * waits in the queue for its handler instead of landing before the handler exists.
 */
const yieldToMain = ctx.isReducedMotion
  ? () => Promise.resolve()
  : () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const nav = initNav(ctx);
wireAnchors(ctx, { beforeNavigate: nav.closeMenu });

// Lenis stays stopped until the preloader hands the page over.
async function boot(): Promise<void> {
  await yieldToMain();
  const hero = initHero(ctx);
  for (const [name, init] of SECTIONS) {
    await yieldToMain();
    runSafely(name, () => init(ctx));
  }
  document.fonts?.ready.then(() => ctx.ScrollTrigger.refresh());
  // boot can now finish after `load`, so refresh right away if that moment has passed
  if (document.readyState === 'complete') ctx.ScrollTrigger.refresh();
  else addEventListener('load', () => ctx.ScrollTrigger.refresh());
  initPreloader(ctx, { onReveal: hero.playIntro, onOpen: () => followHash(ctx) });
}

void boot();
