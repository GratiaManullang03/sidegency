// Header: its colour follows the room behind it, the menu opens below lg, and the current section
// is underlined.
import { MQ } from '../../../lib/breakpoints';
import { $$, mustGet } from '../../core/dom';
import type { MedievalContext } from '../core/context';

/** The room behind the header is the last one whose top has passed this line. */
const HEADER_LINE_PX = 40;
/** Link targets count as current when they cover this part of the screen height. */
const READING_LINE = 0.4;
/** While a pinned room still fills the screen, its picture runs up under the header. */
const FILLED_TOLERANCE_PX = 8;

type Ground = 'teal' | 'saffron' | 'sand' | 'charcoal' | 'none';

export interface Header {
  refresh: () => void;
  closeMenu: () => void;
  /** The hero camera stands in front of the sand-coloured cloth. */
  setAtCloth: (isAtCloth: boolean) => void;
  /** The arch with Gratia's and Piere's pictures has opened. */
  setPicturesOpen: (isOpen: boolean) => void;
}

const isGround = (value: string | undefined): value is Ground =>
  value === 'teal' ||
  value === 'saffron' ||
  value === 'sand' ||
  value === 'charcoal' ||
  value === 'none';

export function initHeader(ctx: MedievalContext): Header {
  const { motion } = ctx;
  const root = document.documentElement;
  const header = mustGet('.top');
  const main = mustGet('main');
  const burger = mustGet<HTMLButtonElement>('.burger');
  const links = $$<HTMLAnchorElement>('.top nav a[href^="#"]');
  const targets = links.map((link) => ({ link, section: mustGet(link.hash) }));
  const rooms = $$('[data-ground]');
  const secondSide = mustGet('.side.b');
  const letterTitle = mustGet('.contact h2');
  const compact = matchMedia(MQ.compact);
  const pinned = matchMedia(MQ.pinned);
  let isAtCloth = false;
  let arePicturesOpen = false;

  const roomBehind = () =>
    rooms.findLast((room) => room.getBoundingClientRect().top <= HEADER_LINE_PX) ?? rooms[0];

  /** Rooms with a picture that reaches the top of the screen while they are pinned. */
  const hasOpenPicture = (room: HTMLElement) =>
    room.id === 'marketing' ||
    room.tagName === 'FOOTER' ||
    (room.id === 'websites' && pinned.matches);

  function groundOf(room: HTMLElement): Ground {
    const fillsScreen = room.getBoundingClientRect().bottom >= innerHeight - FILLED_TOLERANCE_PX;
    if (room.id === 'home' && isAtCloth) return 'sand';
    if (room.id === 'contact') {
      const textTop = motion
        ? letterTitle.getBoundingClientRect().top - 84
        : room.getBoundingClientRect().top + 60;
      return textTop < 0 ? 'teal' : 'none';
    }
    if (room.id === 'services') {
      if (arePicturesOpen) return compact.matches || !fillsScreen ? 'teal' : 'none';
      if (!compact.matches) return 'sand';
      return secondSide.getBoundingClientRect().top <= HEADER_LINE_PX ? 'saffron' : 'teal';
    }
    if (motion && hasOpenPicture(room) && fillsScreen) return 'none';
    return isGround(room.dataset.ground) ? room.dataset.ground : 'none';
  }

  function isLight(room: HTMLElement, ground: Ground): boolean {
    if (room.id === 'services') return !arePicturesOpen && ground !== 'teal';
    return ground === 'sand' || room.dataset.tone === 'light';
  }

  function refresh(): void {
    const room = roomBehind();
    if (!room) return;
    const ground = groundOf(room);
    header.dataset.ground = ground;
    header.classList.toggle('light', isLight(room, ground));

    const line = innerHeight * READING_LINE;
    const current = targets.findLast(({ section }) => {
      const { top, bottom } = section.getBoundingClientRect();
      return top < line && bottom > line;
    });
    for (const { link } of targets) link.classList.toggle('on', link === current?.link);
  }

  const setMenu = (isOpen: boolean) => {
    root.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    // the menu covers the page, so nothing behind it may take focus
    main.inert = isOpen;
    if (isOpen) motion?.lenis.stop();
    else motion?.lenis.start();
  };
  const isMenuOpen = () => root.classList.contains('open');
  const closeMenu = () => {
    if (isMenuOpen()) setMenu(false);
  };

  burger.addEventListener('click', () => setMenu(!isMenuOpen()));
  addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isMenuOpen()) return;
    closeMenu();
    burger.focus();
  });
  compact.addEventListener('change', closeMenu);
  addEventListener('scroll', refresh, { passive: true });
  addEventListener('resize', refresh);
  refresh();

  if (motion) {
    const scrollTrigger = { start: 0, end: 'max', scrub: 0.3 };
    ctx.gsap.to(header, { '--p': 1, ease: 'none', scrollTrigger });
  }

  return {
    refresh,
    closeMenu,
    setAtCloth: (value) => {
      if (value === isAtCloth) return;
      isAtCloth = value;
      refresh();
    },
    setPicturesOpen: (value) => {
      if (value === arePicturesOpen) return;
      arePicturesOpen = value;
      refresh();
    },
  };
}
