import { expect, it } from 'vitest';
import { fill } from './template';

it('fills known placeholders and keeps unknown ones', () => {
  expect(fill('{count} of {total}', { count: 3 })).toBe('3 of {total}');
});

it('does not fill braces that come from a value', () => {
  expect(fill('{name}: {message}', { name: '{message}', message: 'hi' })).toBe('{message}: hi');
});
