export class InvalidSku extends Error {}

// Canonical form: upper-case, runs of whitespace/underscores become one hyphen, then A-Z0-9 groups joined by hyphens.
export function normalizeSku(raw) {
  if (typeof raw !== 'string') throw new InvalidSku(String(raw));
  const s = raw.trim().toUpperCase().replace(/[\s_]+/g, '-');
  if (!/^[A-Z0-9]+(-[A-Z0-9]+)*$/.test(s)) throw new InvalidSku(raw);
  return s;
}
