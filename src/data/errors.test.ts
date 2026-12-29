import { expect, it } from 'vitest';
import { errorCodeOf } from './errors';

it('reads the code from the path of an error page file', () => {
  expect(errorCodeOf('/404')).toBe('404');
  expect(errorCodeOf('/500.html')).toBe('500');
  expect(errorCodeOf('/medieval/503/')).toBe('503');
  expect(() => errorCodeOf('/about')).toThrow();
});
