/** One broken section must not take the rest of the page down with it. */
export function runSafely(name: string, fn: () => void): void {
  try {
    fn();
  } catch (error) {
    if (import.meta.env.DEV) console.error(`[init:${name}]`, error);
  }
}
