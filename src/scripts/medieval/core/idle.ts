// Moments in which heavy work does not get in the visitor's way.

const IDLE_TIMEOUT_MS = 300;

/** Safari has no requestIdleCallback. */
export const whenIdle = () =>
  new Promise<void>((resolve) => {
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => resolve(), { timeout: IDLE_TIMEOUT_MS });
    } else {
      setTimeout(resolve, IDLE_TIMEOUT_MS);
    }
  });

export const pageLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === 'complete') resolve();
    else addEventListener('load', () => resolve(), { once: true });
  });

/** Resolves once what is in the page now is on the screen. */
export const painted = () =>
  new Promise<void>((resolve) => {
    // the first callback runs before the paint, the second after it
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
