import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
import { unified } from "unified";
import remarkParse from "remark-parse";
import { currencySafeRemarkPlugins } from "./currency-safe-remark-plugins";

function walk(node: any, visit: (node: any) => void) {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
}

describe("currency-safe Markdown math handling", () => {
  it("keeps currency links as prose and still recognizes display math", () => {
    const markdown =
      "[$40 million seed round](https://example.com) and **$0.042 per million input tokens**.\n\n$$\nx^2\n$$";
    const tree = unified()
      .use(remarkParse)
      .use(currencySafeRemarkPlugins)
      .parse(markdown);
    const nodes: any[] = [];
    walk(tree, (node) => nodes.push(node));

    expect(nodes.some((node) => node.type === "link" && node.children.some((child: any) => child.value === "$40 million seed round"))).toBe(true);
    expect(nodes.some((node) => node.type === "math" && node.value === "x^2")).toBe(true);
    expect(nodes.some((node) => node.type === "inlineMath")).toBe(false);
  });
});

// Cost-reporting pages render Markdown that is full of currency
// ("$0.75/$3.75", "~$3.60-$4.00"). Under default remark-math these parse as
// inline math and the dollar signs vanish from the published figures.
//
// Behavioral check: import each real page, find the <Markdown> element it
// renders, and run the plugin list *that page actually passes* over a currency
// string. Aliasing, spreading or re-exporting the list cannot break this; a
// page that wires in default remark-math does.
vi.mock("react-markdown", () => ({
  default: function MarkdownStub() {
    return null;
  },
}));
vi.mock("next/link", () => ({ default: () => null }));
vi.mock("rehype-katex", () => ({ default: () => undefined }));
vi.mock("@/components/SiteChrome", () => ({ SiteHeader: () => null, SiteFooter: () => null }));
vi.mock("@/components/CopyCommand", () => ({ default: () => null }));
vi.mock("@/components/ReportCharts", () => ({ default: () => null }));
vi.mock("@/components/PostShareBar", () => ({ default: () => null }));
vi.mock("@/content/blog/reflex-agents-and-classifiers/post.md", () => ({ default: "body\n" }));
vi.mock("@/content/reports/agent-role-intelligence.md", () => ({ default: "# t\n\nbody\n" }));
vi.mock("@/content/reports/ci-churn/postmortem.md", () => ({ default: "# t\n\n## s\n\nbody\n" }));

const CURRENCY = "Costs $0.75/$3.75 per run, about ~$3.60-$4.00 total, or $1.50 each.";

function findMarkdown(el: any, Markdown: unknown): ReactElement | null {
  if (!el || typeof el !== "object") return null;
  if (el.type === Markdown) return el;
  const kids = el.props?.children;
  for (const child of Array.isArray(kids) ? kids : [kids]) {
    const hit = findMarkdown(child, Markdown);
    if (hit) return hit;
  }
  return null;
}

describe("pages that render report Markdown keep currency as prose", () => {
  const pages = [
    "@/app/research/agent-role-intelligence/page",
    "@/app/research/ci-churn/page",
    "@/app/blog/reflex-agents-and-classifiers/page",
  ];

  for (const pagePath of pages) {
    it(`${pagePath}: its remarkPlugins yield no inlineMath for currency`, async () => {
      const Markdown = (await import("react-markdown")).default;
      const mod = await import(pagePath);
      const tree = await mod.default({ params: Promise.resolve({}) });
      const md = findMarkdown(tree, Markdown);
      expect(md, "page renders a <Markdown> element").not.toBeNull();
      const plugins = (md as any).props.remarkPlugins;
      expect(Array.isArray(plugins)).toBe(true);
      const parsed = unified().use(remarkParse).use(plugins).parse(CURRENCY);
      const inline: string[] = [];
      walk(parsed, (n) => n.type === "inlineMath" && inline.push(n.value));
      expect(inline).toEqual([]);
    });
  }

  // Guard the guard: default remark-math must be detectable by this check.
  it("control: default remark-math does produce inlineMath for the same text", async () => {
    const remarkMath = (await import("remark-math")).default;
    const parsed = unified().use(remarkParse).use(remarkMath).parse(CURRENCY);
    let found = false;
    walk(parsed, (n) => { if (n.type === "inlineMath") found = true; });
    expect(found).toBe(true);
  });
});

describe("report sources have no inlineMath under the shared plugin list", () => {
  const root = join(__dirname, "..", "..");
  for (const report of [
    "content/reports/agent-role-intelligence.md",
    "content/reports/ci-churn/postmortem.md",
  ]) {
    it(report, () => {
      const markdown = readFileSync(join(root, report), "utf8");
      const tree = unified().use(remarkParse).use(currencySafeRemarkPlugins).parse(markdown);
      const inline: string[] = [];
      walk(tree, (node) => { if (node.type === "inlineMath") inline.push(node.value); });
      expect(inline).toEqual([]);
    });
  }
});
