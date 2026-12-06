import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import { reflexPostRemarkPlugins } from "./reflex-post-remark-plugins";

function walk(node: any, visit: (node: any) => void) {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
}

describe("reflex post Markdown math handling", () => {
  it("keeps currency links as prose and still recognizes display math", () => {
    const markdown =
      "[$40 million seed round](https://example.com) and **$0.042 per million input tokens**.\n\n$$\nx^2\n$$";
    const tree = unified()
      .use(remarkParse)
      .use(reflexPostRemarkPlugins)
      .parse(markdown);
    const nodes: any[] = [];
    walk(tree, (node) => nodes.push(node));

    expect(nodes.some((node) => node.type === "link" && node.children.some((child: any) => child.value === "$40 million seed round"))).toBe(true);
    expect(nodes.some((node) => node.type === "math" && node.value === "x^2")).toBe(true);
    expect(nodes.some((node) => node.type === "inlineMath")).toBe(false);
  });
});

// Cost-reporting research pages render report Markdown that is full of
// currency ("$0.75/$3.75", "~$3.60-$4.00"). Under default remark-math these
// parse as inline math and the dollar signs vanish from the published figures.
describe("research report pages keep currency as prose", () => {
  const root = join(__dirname, "..", "..");
  const pages = [
    {
      page: "app/research/agent-role-intelligence/page.tsx",
      report: "content/reports/agent-role-intelligence.md",
    },
    {
      page: "app/research/ci-churn/page.tsx",
      report: "content/reports/ci-churn/postmortem.md",
    },
  ];

  for (const { page, report } of pages) {
    it(`${page} uses the shared plugin list`, () => {
      const source = readFileSync(join(root, page), "utf8");
      expect(source).toMatch(/remarkPlugins=\{reflexPostRemarkPlugins\}/);
      expect(source).toContain("@/lib/blog/reflex-post-remark-plugins");
      expect(source).not.toMatch(/from "remark-math"/);
    });

    it(`${report} has no inlineMath node under that plugin list`, () => {
      const markdown = readFileSync(join(root, report), "utf8");
      const tree = unified()
        .use(remarkParse)
        .use(reflexPostRemarkPlugins)
        .parse(markdown);
      const inline: string[] = [];
      walk(tree, (node) => {
        if (node.type === "inlineMath") inline.push(node.value);
      });
      expect(inline).toEqual([]);
    });
  }
});
