import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import type { PluggableList } from "unified";

// Shared by the reflex blog post and the cost-reporting research pages
// (agent-role-intelligence, ci-churn). These documents discuss prices, not
// inline formulae. Keep block math available, but don't treat ordinary
// single-dollar currency as an opening math delimiter.
export const currencySafeRemarkPlugins: PluggableList = [
  remarkGfm,
  [remarkMath, { singleDollarTextMath: false }],
];
