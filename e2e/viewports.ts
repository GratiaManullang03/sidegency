import type { Page } from '@playwright/test';

// The responsive matrix from docs/CODE_PRINCIPLES.md §8.1.
export const VIEWPORTS = [
  [320, 640],
  [375, 667],
  [390, 844],
  [414, 896],
  [667, 375],
  [768, 1024],
  [820, 1180],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
] as const;

export const MIN_TARGET_PX = 44;

export const horizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
