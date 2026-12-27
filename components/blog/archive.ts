import { blogPosts, type BlogPost } from "@/data/blog";
import { bylineOf } from "@/lib/byline";

// ── Dates ────────────────────────────────────────────────────────────────────

/** Some dates are stored as "September 08, 2026"; print them all one way. */
export const dateText = (date: string) => date.replace(/ 0(\d),/, " $1,");

export function dateIso(date: string): string {
  const d = new Date(date);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

// ── Search: every word typed must start a word somewhere in the post ─────────

/** Folding keeps the length, so a match position is also a position in the original text. */
const fold = (text: string) => text.toLowerCase().replace(/[\u2018\u2019]/g, "'");
const isWordCharacter = (c: string | undefined) => c !== undefined && /[\p{L}\p{N}]/u.test(c);

export const termsOf = (query: string) =>
  fold(query)
    .split(/\s+/)
    .map((term) => term.replace(/^["“”(),;:!?·]+|["“”(),;:!?·]+$/g, ""))
    .filter((term) => /[\p{L}\p{N}]/u.test(term));

/** Positions in folded `text` where `term` begins a word. */
function hits(text: string, term: string): number[] {
  const found: number[] = [];
  for (let at = text.indexOf(term); at !== -1; at = text.indexOf(term, at + 1)) {
    if (!isWordCharacter(term[0]) || !isWordCharacter(text[at - 1])) found.push(at);
  }
  return found;
}
const has = (text: string, term: string) => hits(text, term).length > 0;

/** Cuts `raw` into runs, saying which of them matched. */
export function matchRuns(raw: string, terms: readonly string[]): { text: string; hit: boolean }[] {
  const text = fold(raw);
  const ranges = terms.flatMap((term) => hits(text, term).map((at) => [at, at + term.length])).sort((a, b) => a[0] - b[0]);
  const runs: { text: string; hit: boolean }[] = [];
  let position = 0;
  for (const [from, to] of ranges) {
    if (to <= position) continue;
    const start = Math.max(from, position);
    if (start > position) runs.push({ text: raw.slice(position, start), hit: false });
    runs.push({ text: raw.slice(start, to), hit: true });
    position = to;
  }
  if (position < raw.length) runs.push({ text: raw.slice(position), hit: false });
  return runs;
}

// ── The archive, newest first ────────────────────────────────────────────────

export type ArchiveItem = {
  post: BlogPost;
  byline: string;
  /** Folded text a reader can see on the card, and the same with the tags. */
  shown: string;
  all: string;
};

const SEPARATOR = " \n ";

export const archive: readonly ArchiveItem[] = blogPosts
  .map((post) => {
    const by = bylineOf(post.author);
    // The organisation is left out: it is the same on every post, so "gaia" would match them all.
    const shown = fold([post.title, post.description, post.category, by.name, by.role].join(SEPARATOR));
    return { post, byline: by.text, shown, all: [shown, ...(post.tags ?? []).map(fold)].join(SEPARATOR) };
  })
  .sort((a, b) => new Date(b.post.date).getTime() - new Date(a.post.date).getTime());

/** An empty name means every category. */
export function inCategory(items: readonly ArchiveItem[], name: string): readonly ArchiveItem[] {
  return name ? items.filter((item) => item.post.category === name) : items;
}

/** Fullest first. */
export const categories: readonly string[] = [...new Set(archive.map((item) => item.post.category))]
  .map((name) => ({ name, count: inCategory(archive, name).length }))
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  .map(({ name }) => name);

export const search = (terms: readonly string[]) => archive.filter((item) => terms.every((term) => has(item.all, term)));

/** Tags that explain a match nothing printed on the card does. */
export function matchedTags(item: ArchiveItem, terms: readonly string[]): { tags: string[]; terms: string[] } {
  const unseen = terms.filter((term) => !has(item.shown, term));
  return { terms: unseen, tags: (item.post.tags ?? []).filter((tag) => unseen.some((term) => has(fold(tag), term))) };
}
