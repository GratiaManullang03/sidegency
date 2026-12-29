import { expect, it } from 'vitest';
import { errorCodeOf } from './errors';

it('reads the code from the route of an error page', () => {
  expect(errorCodeOf('/404')).toBe('404');
  expect(errorCodeOf('/medieval/503/')).toBe('503');
  expect(() => errorCodeOf('/about')).toThrow();
});
