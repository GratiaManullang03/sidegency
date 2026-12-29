// MVPs and web apps: a sample booking app goes from sketch to prototype to a working product.
import { DEPARTURES, SAMPLE_APP, SEATS } from '../../../data/medieval/sample-app';
import type { CopyKey } from '../../../data/medieval/copy';
import { MQ } from '../../../lib/breakpoints';
import { fill } from '../../../lib/template';
import { $$, mustGet } from '../../core/dom';
import type { MedievalContext } from '../core/context';
import { make } from '../core/elements';
import { createProgress } from '../core/progress';
import { showScene } from '../core/visible';
import { createBlueprintScene } from '../gl/scenes/blueprint';

/** 0 sketch, 1 prototype, 2 live. */
type Stage = 0 | 1 | 2;
const STAGES: readonly Stage[] = [0, 1, 2];
/** Scroll positions in the pinned room where the next stage begins, and where its button leads. */
const PROTOTYPE_AT = 0.28;
const LIVE_AT = 0.62;
const STAGE_POSITIONS: Readonly<Record<Stage, number>> = { 0: 0.12, 1: 0.45, 2: 0.85 };
/** On small screens each stage starts when the app's top passes this part of the screen. */
const COMPACT_STARTS: Readonly<Record<Stage, string>> = {
  0: 'top 95%',
  1: 'top 60%',
  2: 'top 35%',
};
/** The next room covers the last screen height of this one. */
const PINNED_END = 'bottom 200%';

/** How far each trip card lies off its place in the sketch: x, y, rotation, layer. */
const TRIP_OFFSETS = [
  { '--x': '-20px', '--y': '8px', '--r': '1.3deg', '--i': '3' },
  { '--x': '16px', '--y': '-4px', '--r': '-1.8deg', '--i': '2' },
  { '--x': '-8px', '--y': '10px', '--r': '0.9deg', '--i': '1' },
] as const;

export function initSampleApp(ctx: MedievalContext): void {
  const { gsap, ScrollTrigger, language, scenes, motion } = ctx;
  const section = mustGet('.mvp');
  const app = mustGet('.app', section);
  const daysBox = mustGet('.days', app);
  const tripsBox = mustGet('.trips', app);
  const total = mustGet('#seats');
  const message = mustGet('#tick');
  const stageButtons = $$<HTMLButtonElement>('[data-stage]', section);

  const seats: number[][] = SEATS.map((day) => [...day]);
  let day = 0;
  let booked = 0;
  let messageKey: CopyKey = 'appIdle';
  let stage: Stage = 2;

  const seatsLeft = (count: number): string => {
    const { copy } = language;
    if (count === 0) return copy.appFull;
    return count === 1 ? copy.appSeatLeft : fill(copy.appSeatsLeft, { count });
  };

  function drawDays(): void {
    const buttons = SAMPLE_APP[language.lang].days.map((name, i) => {
      const button = make('button', '', name);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(i === day));
      button.addEventListener('click', () => {
        day = i;
        messageKey = 'appIdle';
        drawApp();
        $$('button', daysBox)[i]?.focus();
      });
      return button;
    });
    daysBox.replaceChildren(...buttons);
  }

  function drawTrips(): void {
    const { copy, lang } = language;
    const cards = SAMPLE_APP[lang].trips.map((name, i) => {
      const left = seats[day]?.[i] ?? 0;
      const time = DEPARTURES[i] ?? '';
      const card = make('div', 'trip blk');
      for (const [property, value] of Object.entries(TRIP_OFFSETS[i] ?? {})) {
        card.style.setProperty(property, value);
      }
      const label = make('span', '', name);
      label.append(make('small', '', seatsLeft(left)));
      const button = make('button', '', left ? copy.appBook : copy.appFull);
      button.type = 'button';
      button.disabled = left === 0;
      button.setAttribute('aria-label', `${button.textContent}: ${name}, ${time}`);
      button.addEventListener('click', () => book(i));
      card.append(make('b', '', time), label, button);
      return card;
    });
    tripsBox.replaceChildren(...cards);
  }

  function book(trip: number): void {
    const row = seats[day];
    if (!row?.[trip]) return;
    row[trip] -= 1;
    booked++;
    messageKey = 'appBooked';
    drawApp();
    $$('.trip button', tripsBox)[trip]?.focus({ preventScroll: true });
    if (!motion) return;
    const pop = { y: 0, duration: 0.5, ease: 'back.out(3)', clearProps: 'transform' };
    gsap.fromTo('.tick span', { y: 14 }, pop);
  }

  function drawApp(): void {
    drawDays();
    drawTrips();
    total.textContent = fill(language.copy.appTotal, { count: booked });
    message.textContent = language.copy[messageKey];
  }

  function setStage(next: Stage): void {
    stage = next;
    app.dataset.s = String(next);
    // only the finished product can be used
    app.inert = next < 2;
    for (const button of stageButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.stage === String(next)));
    }
  }

  language.onChange(drawApp);
  setStage(motion ? 0 : 2);
  for (const button of stageButtons) {
    button.addEventListener('click', () => {
      const next = STAGES.find((s) => String(s) === button.dataset.stage);
      if (next === undefined) return;
      setStage(next);
      if (!motion || !matchMedia(MQ.pinned).matches) return;
      const room = section.offsetHeight - 2 * innerHeight;
      ctx.go(section.getBoundingClientRect().top + scrollY + room * STAGE_POSITIONS[next]);
    });
  }
  if (!motion) return;

  const build = (scrollTrigger: ScrollTrigger.Vars) =>
    gsap
      .timeline({ defaults: { ease: 'none' }, scrollTrigger: { scrub: 0.5, ...scrollTrigger } })
      .fromTo(
        app,
        { '--lift': 1, '--mess': 1, '--rx': 56, '--rz': -36, '--sc': 0.7 },
        { '--lift': 0.6, '--mess': 0, '--rx': 50, '--rz': -30, '--sc': 0.76, duration: 0.32 },
      )
      .to(app, {
        '--lift': 0,
        '--rx': 0,
        '--rz': 0,
        '--sc': 1,
        duration: 0.34,
        ease: 'power1.inOut',
      })
      .to({}, { duration: 0.34 });

  const media = gsap.matchMedia();
  media.add(MQ.desktop, () => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: PINNED_END,
      onUpdate: ({ progress }) => {
        const next = progress < PROTOTYPE_AT ? 0 : progress < LIVE_AT ? 1 : 2;
        if (next !== stage) setStage(next);
      },
    });
    build({ trigger: section, start: 'top 30%', end: PINNED_END });
  });
  media.add(MQ.compact, () => {
    build({ trigger: app, start: 'top 98%', end: 'top 12%' });
    for (const next of STAGES) {
      ScrollTrigger.create({
        trigger: app,
        start: COMPACT_STARTS[next],
        onEnter: () => setStage(next),
      });
    }
  });

  leanToPointer(ctx, section);

  const canvas = mustGet<HTMLCanvasElement>('.back canvas', section);
  const drawing = createProgress();
  ScrollTrigger.create({
    trigger: section,
    start: () => (matchMedia(MQ.pinned).matches ? 'top 60%' : 'top 40%'),
    end: PINNED_END,
    onUpdate: (self) => drawing.set(self.progress),
    onRefresh: (self) => drawing.set(self.progress),
  });
  scenes.add('blueprint', section, (tools) => {
    const scene = createBlueprintScene(tools, canvas);
    drawing.attach(scene.setProgress);
    showScene(canvas, scene.frame);
  });
}

/** The app turns a few degrees towards the pointer. */
function leanToPointer({ gsap }: MedievalContext, section: HTMLElement): void {
  if (!matchMedia(MQ.fine).matches) return;
  const figure = mustGet('figure', section);
  const card = mustGet('.lean', section);
  const turnX = gsap.quickTo(card, 'rotationX', { duration: 0.6 });
  const turnY = gsap.quickTo(card, 'rotationY', { duration: 0.6 });
  figure.addEventListener('pointermove', (event) => {
    const rect = figure.getBoundingClientRect();
    turnY(((event.clientX - rect.left) / rect.width - 0.5) * 9);
    turnX((0.5 - (event.clientY - rect.top) / rect.height) * 7);
  });
  figure.addEventListener('pointerleave', () => {
    turnX(0);
    turnY(0);
  });
}
