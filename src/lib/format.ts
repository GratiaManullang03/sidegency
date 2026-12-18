// TODO(T1.3): implement with Intl (id-ID) and add format.test.ts
export function formatRupiah(n: number): string {
  return `Rp ${n}`;
}

export function padCounter(n: number, digits = 3): string {
  return String(n).padStart(digits, '0');
}
