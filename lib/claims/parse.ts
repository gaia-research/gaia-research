import { readStatus, type ClaimStatus } from "./status";

export type Claim = {
  id: string;
  /** Markdown, as the table's cells have it. */
  claim: string;
  where: string;
  record: string;
  status: ClaimStatus;
  /** Every word of the row in lower case, for the search. */
  text: string;
};
export type ClaimSection = { letter: string; title: string; intro: string; claims: Claim[] };
export type ClaimIndex = {
  /** What the page is, from before the first heading. */
  about: string;
  sections: ClaimSection[];
  vocabulary?: { title: string; terms: { status: ClaimStatus; meaning: string }[] };
  /** Every other part of the document, in its own order. */
  parts: { title: string; body: string }[];
};

/** Markdown without its marks. Enough for the inline syntax of a table cell. */
export function plain(markdown: string): string {
  return markdown
    .replace(/\[((?:`[^`]*`|[^[\]`])*)\]\([^)]*\)/g, "$1")
    .split(/`([^`]*)`/)
    .map((part, i) => (i % 2 ? part : part.replace(/\*+/g, "")))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

const COLUMNS: readonly [RegExp, "id" | "claim" | "where" | "record" | "status"][] = [
  [/^#$/, "id"], [/^claim/i, "claim"], [/^where$/i, "where"], [/^record$/i, "record"], [/^status$/i, "status"],
];

const cellsOf = (line: string) => line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((cell) => cell.trim());

function parseSection(title: string, body: string): ClaimSection {
  const lines = body.split("\n");
  const start = lines.findIndex((line) => line.startsWith("|"));
  const table = lines.filter((line) => line.startsWith("|")).map(cellsOf);
  const columns = (table[0] ?? []).map((head) => COLUMNS.find(([pattern]) => pattern.test(plain(head)))?.[1]);
  for (const needed of ["id", "claim", "record", "status"] as const) {
    if (!columns.includes(needed)) throw new Error(`Claim index, section "${title}": the table has no "${needed}" column.`);
  }
  const claims = table.slice(2).map((cells) => {
    const cell = (name: (typeof columns)[number]) => cells[columns.indexOf(name)] ?? "";
    const where = cell("where");
    return {
      id: plain(cell("id")),
      claim: cell("claim"),
      where: where === "—" ? "" : where,
      record: cell("record"),
      status: readStatus(plain(cell("status"))),
      text: cells.map(plain).join(" ").toLowerCase(),
    };
  });
  return { letter: title[0], title: title.slice(4), intro: lines.slice(0, start).join("\n").trim(), claims };
}

function parseVocabulary(body: string) {
  return body.split(/^- /m).slice(1).map((item) => {
    const [, term, meaning] = item.match(/^\*\*(.+?)\*\*\s*—\s*([\s\S]*)$/) ?? [];
    if (!term) throw new Error(`Claim index: a status without a meaning, "${item.trim()}".`);
    return { status: readStatus(plain(term)), meaning: meaning.trim() };
  });
}

/** Reads content/reports/hh-benchmark/claim-index.md into the rows the page counts and prints. */
export function parseClaimIndex(source: string): ClaimIndex {
  const links = new Map<string, string>();
  const markdown = source
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^\[([^\]]+)\]:\s*(\S+)\s*$/gm, (_, name: string, href: string) => { links.set(name, href); return ""; })
    // Each cell is rendered by itself, so a link has to carry its own address.
    .replace(/\]\[([^\]]+)\]/g, (whole, name: string) => (links.has(name) ? `](${links.get(name)})` : whole));

  const [head, ...chunks] = markdown.split(/^## /m);
  const index: ClaimIndex = { about: head.replace(/^# .*$/m, "").trim(), sections: [], parts: [] };
  for (const chunk of chunks) {
    const end = chunk.indexOf("\n");
    const title = chunk.slice(0, end).trim();
    const body = chunk.slice(end).trim();
    if (/^[A-Z] — /.test(title)) index.sections.push(parseSection(title, body));
    else if (/vocabulary/i.test(title)) index.vocabulary = { title, terms: parseVocabulary(body) };
    else index.parts.push({ title, body });
  }
  return index;
}

/** The two floors that claim F7 compares, read from its row. */
export function doorCost({ sections }: ClaimIndex) {
  for (const { claim } of sections.flatMap((s) => s.claims)) {
    const found = plain(claim).match(/product floor ([\d,]+) vs benchmark floor ([\d,]+)/);
    if (found) {
      const [product, benchmark] = found.slice(1).map((n) => Number(n.replaceAll(",", "")));
      return { product, benchmark };
    }
  }
  throw new Error("Claim index: no row states the product floor against the benchmark floor.");
}
