import marcus from "@/content/authors/marcus.json";
import nova from "@/content/authors/nova.json";

export type Byline = { name: string; role: string; text: string };

/** The author records, by the first part of a stored "Name · Role" byline. */
const RECORDS: Record<string, { role: string; organization: string }> = {
  Nova: nova,
  "Marcus Tiongson": marcus,
};

/** The compact canonical byline (docs/authorship/nova-editorial-authority.md), read from the author records. */
export function bylineOf(author: string): Byline {
  const name = author.split("·")[0].trim();
  const record = RECORDS[name];
  if (!record) return { name, role: "", text: author };
  return { name, role: record.role, text: `${name} · ${record.role}, ${record.organization}` };
}

export const compactByline = (author: string) => bylineOf(author).text;
