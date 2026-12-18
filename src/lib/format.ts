// Number formatting shared by markup (final values) and scripts (count-up animations).

// Grouping only: currency style in id-ID adds a non-breaking space and ",00".
const RUPIAH_GROUPING = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });

/** Whole rupiah with id-ID grouping: `formatRupiah(2450000)` → `Rp 2.450.000`. */
export function formatRupiah(n: number): string {
  if (!Number.isFinite(n)) throw new RangeError(`formatRupiah: expected a finite number, got ${n}`);
  return `Rp ${RUPIAH_GROUPING.format(Math.round(n))}`;
}

/** Rounded, zero-padded counter text: `padCounter(7)` → `007`. */
export function padCounter(n: number, digits = 3): string {
  return String(Math.round(n)).padStart(digits, '0');
}
