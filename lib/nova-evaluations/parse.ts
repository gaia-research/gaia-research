export type EvaluationSection = { id: string; text: string; line: number };
export type Evaluation = {
  /** The address of the sheet: the name of the report's file. */
  slug: string;
  /** The address of its heading. */
  id: string;
  /** "001", or nothing when the heading carries no number. */
  number: string;
  question: string;
  /** From the bold line under the heading, when it has the usual form. */
  facts?: { author: string; date: string; iso: string; status: string; scope: string };
  /** The Markdown after the heading, and after the bold line if that was read. */
  body: string;
  /** The third-level headings of the body; `line` counts from 1. */
  sections: EvaluationSection[];
  followUps: EvaluationSection[];
};

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** "December 7, 2026" becomes "2026-12-07", and anything that is not a date becomes "". */
function isoDate(text: string) {
  const [, name, day, year] = text.match(/^([A-Za-z]+) (\d{1,2}), (\d{4})$/) ?? [];
  const month = name ? MONTHS.indexOf(name.toLowerCase()) + 1 : 0;
  return month ? `${year}-${String(month).padStart(2, "0")}-${day.padStart(2, "0")}` : "";
}

const slugify = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 60);
const plain = (markdown: string) => markdown.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "").trim();

/** "Nova / December 7, 2026 · Experimental · Tool behavior, not agent lift." */
function readFacts(line: string): Evaluation["facts"] {
  const [lead, status, ...scope] = (line.match(/^\*\*([^*]+)\*\*$/)?.[1] ?? "").trim().split(/\s+·\s+/);
  const [author, date = ""] = lead.split(/\s+\/\s+/);
  const iso = isoDate(date);
  return iso && status && scope.length ? { author, date, iso, status, scope: scope.join(" · ") } : undefined;
}

function readSections(body: string, prefix: string) {
  const sections: EvaluationSection[] = [];
  let fenced = false;
  body.split("\n").forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const heading = fenced ? undefined : line.match(/^### +(.+?)(?: +#+)? *$/)?.[1];
    if (!heading) return;
    const text = plain(heading);
    let id = `${prefix}-${slugify(text)}`;
    while (sections.some((s) => s.id === id)) id += "-2";
    sections.push({ id, text, line: i + 1 });
  });
  return sections;
}

/**
 * Reads one report. Its number and question come from its heading, its date, status
 * and scope from the bold line below. A report in another form keeps both as written.
 */
export function parseEvaluation(slug: string, markdown: string): Evaluation {
  const [, title, rest] = markdown.trim().match(/^## +(.+)\n([\s\S]*)$/) ?? [];
  if (!title) throw new Error(`Nova's evaluation "${slug}" does not open with a second-level heading.`);
  const [, number = "", question = plain(title)] = plain(title).match(/^(\d+)\s*·\s*(.+)$/) ?? [];
  const [first, ...others] = rest.trim().split("\n");
  const facts = readFacts(first.trim());
  const body = (facts ? others.join("\n") : rest).trim();
  const id = `evaluation-${number || slugify(question)}`;
  const sections = readSections(body, id);
  return { slug, id, number, question, facts, body, sections, followUps: sections.filter((s) => /\bfollow-?up\b/i.test(s.text)) };
}

/** The newest first, and on the same day the later number first. */
export function newestFirst(evaluations: readonly Evaluation[]) {
  return [...evaluations].sort((a, b) => (b.facts?.iso ?? "").localeCompare(a.facts?.iso ?? "") || Number(b.number) - Number(a.number));
}
