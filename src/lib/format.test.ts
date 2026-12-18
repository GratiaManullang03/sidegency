import { describe, expect, it } from 'vitest';
import { formatRupiah, padCounter } from './format';

describe('formatRupiah', () => {
  it('formats the commission exactly as the legacy markup', () => {
    expect(formatRupiah(2_450_000)).toBe('Rp 2.450.000');
  });

  it('uses a plain space and no decimals', () => {
    expect(formatRupiah(825_000)).toBe('Rp 825.000');
    expect(formatRupiah(0)).toBe('Rp 0');
  });

  it('rounds fractional values from the count-up tween', () => {
    expect(formatRupiah(1234.6)).toBe('Rp 1.235');
  });

  it('rejects non-finite input', () => {
    expect(() => formatRupiah(Number.NaN)).toThrow(RangeError);
    expect(() => formatRupiah(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe('padCounter', () => {
  it('pads to three digits by default', () => {
    expect(padCounter(0)).toBe('000');
    expect(padCounter(7)).toBe('007');
    expect(padCounter(100)).toBe('100');
  });

  it('pads to a custom width', () => {
    expect(padCounter(1, 2)).toBe('01');
  });

  it('rounds before padding', () => {
    expect(padCounter(42.6)).toBe('043');
  });
});
