/** Fills `{key}` placeholders. A placeholder without a value stays as it is, so tests can catch it. */
export function fill(template: string, values: Readonly<Record<string, string | number>>): string {
  // one pass: a value that itself contains braces is never filled again
  return template.replace(/\{(\w+)\}/g, (placeholder, key: string) =>
    String(values[key] ?? placeholder),
  );
}
