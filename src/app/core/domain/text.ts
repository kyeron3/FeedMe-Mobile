/**
 * Text as a search compares it: no capitals, no accents. "tojas" finds "Tojás", which matters on
 * a phone, where every accent is a long press.
 */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Lower case with the accents kept - what makes two category names the same one. */
export function nameKey(name: string): string {
  return name.trim().toLocaleLowerCase('hu');
}

const collator = new Intl.Collator('hu');

/** Hungarian alphabetical order. */
export function byName(a: { name: string }, b: { name: string }): number {
  return collator.compare(a.name, b.name);
}
