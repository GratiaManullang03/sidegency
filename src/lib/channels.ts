// Which contact details in site.ts are real. The medieval style hides a channel that is still a
// placeholder, so no visitor writes to an address that does not exist.

/** The address, or null while it is on the reserved `.example` domain. */
export function realEmail(email: string): string | null {
  return email.endsWith('.example') ? null : email;
}

/** Digits for a wa.me link, or null while the number is the all-zero placeholder. */
export function realWhatsapp(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  // country code, then at least one digit that is not zero
  return /[1-9]/.test(digits.slice(2)) ? digits : null;
}

export function realLinks<T extends { readonly href: string }>(links: readonly T[]): T[] {
  return links.filter((link) => link.href.startsWith('https://'));
}
