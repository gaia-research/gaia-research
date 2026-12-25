import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import type { Nodes, Root } from "mdast";
import type {} from "mdast-util-math";
import type { PluggableList } from "unified";

// Shared by the reflex blog post and the cost-reporting research pages
// (agent-role-intelligence, ci-churn). These documents discuss prices, not
// inline formulae. Keep block math available, but don't treat ordinary
// single-dollar currency as an opening math delimiter.
export const currencySafeRemarkPlugins: PluggableList = [
  remarkGfm,
  [remarkMath, { singleDollarTextMath: false }],
];

/** "$1.00/1M input, $0.10/1M" is two prices, not a formula: a number that runs on into words. */
const PRICE = /^\d[^=\\]*[a-z]{2}/i;

// For documents that hold both inline formulae and prices. Whatever remark-math
// took for a formula but reads as a price is put back as the author typed it.
function pricesAsTyped() {
  return (tree: Root, file: { value: unknown }) => {
    const source = String(file.value);
    const visit = (parent: { children: Nodes[] }) => {
      parent.children = parent.children.map((node) => {
        if (node.type === "inlineMath" && PRICE.test(node.value) && node.position) {
          const { start, end } = node.position;
          return { type: "text", value: source.slice(start.offset, end.offset) };
        }
        if ("children" in node) visit(node as { children: Nodes[] });
        return node;
      });
    };
    visit(tree as { children: Nodes[] });
  };
}

export const mathWithPricesRemarkPlugins: PluggableList = [remarkGfm, remarkMath, pricesAsTyped];
