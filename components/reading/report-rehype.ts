import type { Element, ElementContent, Root } from "hast";
import { addClass } from "./rehype-reading";

/** Splits a text so that every hyphenated name lands at an odd index. */
export const HYPHENATED = /(\S*\w-\w\S*)/;

/** A formula written in more characters than this does not fit a line of prose. */
const LONG_FORMULA = 40;

const element = (tagName: string, properties: Element["properties"], children: ElementContent[] = []): Element => ({ type: "element", tagName, properties, children });
const text = (value: string): ElementContent => ({ type: "text", value });

/** Everything a node holds, a formula's hidden copy included: it is measured, not read. */
const contents = (node: ElementContent): string =>
  node.type === "text" ? node.value : node.type === "element" ? node.children.map(contents).join("") : "";

function descendants(node: Element | Root): Element[] {
  return node.children.flatMap((child) => (child.type === "element" ? [child, ...descendants(child)] : []));
}
export const byTag = (node: Element | Root, ...tags: string[]) => descendants(node).filter((el) => tags.includes(el.tagName));

/** What a plain report needs beyond the shared reading pass. Runs after KaTeX. */
export function rehypeReport() {
  return (tree: Root) => {
    // The provenance note that opens a report is its check sheet.
    const first = tree.children.find((node) => node.type === "element");
    if (first?.type === "element" && first.tagName === "blockquote") addClass(first, "rpt-receipt");

    byTag(tree, "h2", "h3").forEach(keepHyphens);
    byTag(tree, "table").forEach(measure);
    for (const el of byTag(tree, "span")) {
      if (!Array.isArray(el.properties.className) || !el.properties.className.includes("katex")) continue;
      const [source] = byTag(el, "annotation");
      if (source && contents(source).length > LONG_FORMULA) addClass(el, "rpt-formula");
    }
  };
}

/** Hyphenated names stay on one line inside a balanced heading. */
function keepHyphens(heading: Element) {
  heading.children = heading.children.flatMap((node) => {
    if (node.type !== "text") return [node];
    const parts = node.value.split(HYPHENATED).map((part, i) => (i % 2 ? element("span", { className: ["keep"] }, [text(part)]) : text(part)));
    return parts.filter((part) => part.type !== "text" || part.value);
  });
}

/** Column widths from what the cells hold, so that no cell falls to one word a line. */
function measure(table: Element) {
  const [head, ...rows] = byTag(table, "tr").map((row) => byTag(row, "th", "td"));
  if (!head) return;
  let total = 0;

  head.forEach((th, column) => {
    const cells = rows.map((row) => row[column]).filter(Boolean);
    const held = cells.map((cell) => contents(cell).trim());
    const longest = Math.max(0, ...held.map((t) => t.length));
    if (longest <= (column === 0 ? 16 : 11)) {
      cells.forEach((cell) => addClass(cell, "rpt-short"));
      total += 3;
      return;
    }
    // A value with its deviation ("98.9% (±4.0)") may break before the bracket.
    const paired = longest <= 16 && held.every((t) => /\d.*\(/.test(t));
    const width = paired ? 4 : longest <= 32 ? 5.5 : longest <= 60 ? 6.75 : longest <= 110 ? 7.75 : 12;
    th.properties.style = `min-width: ${width}rem`;
    total += width + 1.1;
  });

  if (head.length >= 8) addClass(table, "rpt-dense");
  if (head.length > 2) table.properties.style = `min-width: ${(total - 1.1).toFixed(1)}rem`;

  // A path may break after a slash, never in the middle of a word.
  for (const code of byTag(table, "code")) {
    const [only, ...more] = code.children;
    if (only?.type !== "text" || more.length) continue;
    code.children = only.value.split(/(?<=[/@_:])/).flatMap((part, i) => (i ? [element("wbr", {}), text(part)] : [text(part)]));
  }
}
