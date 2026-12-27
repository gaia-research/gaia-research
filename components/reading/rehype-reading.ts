import type { Element, ElementContent, Root, RootContent } from "hast";
import { researchEntries, type ResearchEntry } from "@/data/research";

export type Section = { id: string; text: string };
export type Collected = { sections: Section[]; citations: ResearchEntry[] };

const entryByHref = new Map(researchEntries.map((entry) => [entry.href, entry]));

/** The ledger entry a link leads to, if it leads to one. */
export function ledgerEntry(href: string): ResearchEntry | undefined {
  return entryByHref.get(href.split("#")[0].replace(/(.)\/$/, "$1"));
}

/** "What the first run got wrong" becomes "what-the-first-run-got-wrong". */
function slugify(text: string) {
  return text.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 80) || "section";
}

export function addSection(found: Collected, text: string, given?: string): string {
  let id = given ?? slugify(text);
  if (!given) while (found.sections.some((s) => s.id === id)) id += "-2";
  found.sections.push({ id, text });
  return id;
}

export function addCitation(found: Collected, entry: ResearchEntry) {
  if (!found.citations.includes(entry)) found.citations.push(entry);
}

const isElement = (node: RootContent | ElementContent | undefined, tag?: string): node is Element =>
  node?.type === "element" && (!tag || node.tagName === tag);

export function textOf(node: RootContent | ElementContent): string {
  if (node.type === "text") return node.value;
  if (!isElement(node)) return "";
  // KaTeX prints a formula twice, for the eye and for screen readers. Read the first.
  if (String(node.properties.className ?? "").includes("katex-mathml")) return "";
  return node.children.map(textOf).join("");
}

export function addClass(node: Element, name: string) {
  const now = node.properties.className;
  node.properties.className = [...(Array.isArray(now) ? now : now ? [String(now)] : []), name];
}

const hasClass = (node: Element, name: string) => {
  const now = node.properties.className;
  return Array.isArray(now) ? now.includes(name) : now === name;
};

/** Reads the finished Markdown tree once: heading addresses, ledger citations, and a few marks for the stylesheet. */
export function rehypeReading(found: Collected) {
  return (tree: Root) => {
    const top = tree.children;
    const first = top.find((n) => isElement(n));

    const visit = (node: Root | Element) => {
      // Notes to a linter are not prose.
      node.children = (node.children as ElementContent[]).filter((c) => !(c.type === "comment" || ((c as { type: string }).type === "raw" && /^\s*<!--/.test((c as unknown as { value: string }).value)))) as typeof node.children;
      for (const child of node.children) {
        if (!isElement(child)) continue;
        if (child.tagName === "a" && typeof child.properties.href === "string" && child.properties.href.startsWith("/")) {
          const entry = ledgerEntry(child.properties.href);
          if (entry) {
            addCitation(found, entry);
            addClass(child, "cites-ledger");
            child.properties.dataLedger = entry.status.toLowerCase();
          }
        }
        if (child.tagName === "p") {
          const [only, ...more] = child.children.filter((c) => !(c.type === "text" && !c.value.trim()));
          if (!more.length && isElement(only) && hasClass(only, "katex")) { addClass(child, "formula-line"); child.properties.tabIndex = 0; }
          // A picture and its caption, typed as one paragraph.
          if (isElement(only, "img")) { addClass(child, "body-plate"); addClass(only, "blog-post-body-img"); }
        }
        // A displayed formula can be wider than a phone, so it can be reached and scrolled by keyboard.
        if (hasClass(child, "katex-display")) child.properties.tabIndex = 0;
        visit(child);
      }
    };
    visit(tree);

    for (const node of top) {
      if (isElement(node, "h2")) node.properties.id = addSection(found, textOf(node).trim(), node.properties.id as string | undefined);
    }
    if (isElement(first, "hr")) addClass(first, "is-idle");
    markSources(top.filter((n): n is Element => isElement(n)));
  };
}

/** The list of sources that closes many posts is set as notes, not as prose. */
function markSources(blocks: Element[]) {
  const label = /^(sources|references)\b/i;
  const heading = blocks.findIndex((n) => n.tagName === "h2" && label.test(textOf(n).trim()));
  const lead = blocks.findIndex((n) => n.tagName === "p" && isElement(n.children[0], "strong") && label.test(textOf(n).trim()));
  let from = heading >= 0 ? heading + 1 : lead;
  if (from < 0) return;
  if (heading < 0 && textOf(blocks[lead]).trim().length < 60) { addClass(blocks[lead], "is-source-label"); from = lead + 1; }
  for (const node of blocks.slice(from)) if (/^(p|ul|ol)$/.test(node.tagName)) addClass(node, "is-source");
}
