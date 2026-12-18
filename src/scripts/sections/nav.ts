/* Nav: hides while scrolling down, turns Side B between the Side B tracks and contact, jumps
   between sides with the A/B switch, and opens the full-screen menu below xl.
   Source: archive/legacy/script.js 92–100. */
import { MQ } from '../../lib/breakpoints';
import type { MotionContext } from '../core/context';
import { $$, mustGet } from '../core/dom';
import { M } from '../core/motion';

/** The nav only hides once the hero is mostly scrolled past. */
const HIDE_AFTER_PX = 200;
/** Side switch line: just under the nav bar. */
const SIDE_LINE = 'top 64px';
const MENU_SHIFT_PCT = -30;
const MENU_CUT_STEPS = 4;
const MENU_S = 0.4;
const MENU_STAGGER_S = 0.04;

type Side = 'A' | 'B';

const isShown = (el: HTMLElement) => el.getClientRects().length > 0;

export function initNav(ctx: MotionContext): { closeMenu(): void } {
  const nav = mustGet('#nav');
  const burger = mustGet<HTMLButtonElement>('#bg');
  const menu = mustGet('#menu');
  const menuLinks = $$<HTMLAnchorElement>('a', menu);
  const goA = mustGet<HTMLButtonElement>('#goA');
  const goB = mustGet<HTMLButtonElement>('#goB');
  let isMenuOpen = false;

  /** What Tab may reach while the menu is open: the visible nav controls, then the menu. */
  const trapTargets = () => [...$$('a, button', nav).filter(isShown), ...menuLinks];

  const trapFocus = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      closeMenu();
      burger.focus();
      return;
    }
    if (event.key !== 'Tab') return;
    const targets = trapTargets();
    const first = targets[0];
    const last = targets.at(-1);
    if (!first || !last) return;
    const active = document.activeElement;
    const isInside = targets.some((el) => el === active);
    if (!isInside || (event.shiftKey && active === first)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  function closeMenu(): void {
    if (!isMenuOpen) return;
    isMenuOpen = false;
    burger.setAttribute('aria-expanded', 'false');
    menu.classList.remove('open');
    document.removeEventListener('keydown', trapFocus);
    ctx.lenis.start();
  }

  function openMenu(): void {
    isMenuOpen = true;
    burger.setAttribute('aria-expanded', 'true');
    menu.classList.add('open');
    document.addEventListener('keydown', trapFocus);
    ctx.lenis.stop();
    if (ctx.isReducedMotion) return;
    ctx.gsap.fromTo(
      menuLinks,
      { xPercent: MENU_SHIFT_PCT, clipPath: 'inset(0 100% 0 0)' },
      {
        xPercent: 0,
        clipPath: 'inset(0 0% 0 0)',
        stagger: MENU_STAGGER_S,
        duration: MENU_S,
        ease: M.cut(MENU_CUT_STEPS),
        overwrite: true,
      },
    );
  }

  burger.addEventListener('click', () => (isMenuOpen ? closeMenu() : openMenu()));
  // the menu only exists below xl; widening the window (or rotating a tablet) closes it
  matchMedia(MQ.wide).addEventListener('change', (event) => {
    if (event.matches) closeMenu();
  });

  let lastScroll = 0;
  ctx.lenis.on('scroll', ({ scroll }) => {
    nav.classList.toggle('hide', scroll > lastScroll && scroll > HIDE_AFTER_PX && !isMenuOpen);
    lastScroll = scroll;
  });
  // a keyboard user tabbing into a hidden nav must be able to see where focus went
  nav.addEventListener('focusin', () => nav.classList.remove('hide'));

  goA.addEventListener('click', () => ctx.go('#hero'));
  goB.addEventListener('click', () => ctx.go('#bt'));
  const setSide = (side: Side) => {
    nav.classList.remove('A', 'B');
    nav.classList.add(side);
    goA.classList.toggle('on', side === 'A');
    goB.classList.toggle('on', side === 'B');
    goA.setAttribute('aria-pressed', String(side === 'A'));
    goB.setAttribute('aria-pressed', String(side === 'B'));
  };
  ctx.ScrollTrigger.create({
    trigger: '#bt',
    start: SIDE_LINE,
    endTrigger: '#contact',
    end: SIDE_LINE,
    refreshPriority: -1,
    onToggle: (self) => setSide(self.isActive ? 'B' : 'A'),
  });

  return { closeMenu };
}
