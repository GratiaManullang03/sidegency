import { expect, it } from 'vitest';
import { realEmail, realLinks, realWhatsapp } from './channels';

it('hides placeholder contact details', () => {
  expect(realEmail('hello@sidegency.example')).toBeNull();
  expect(realWhatsapp('+62 000 0000 0000')).toBeNull();
  expect(realLinks([{ href: '#' }])).toEqual([]);
});

it('keeps real ones', () => {
  expect(realEmail('someone@studio.test')).toBe('someone@studio.test');
  expect(realWhatsapp('+62 812-0000-0000')).toBe('6281200000000');
  expect(realLinks([{ href: 'https://a.test' }])).toHaveLength(1);
});
