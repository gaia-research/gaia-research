// Which page hook runs for which production page. A hook adjusts the delivery
// of one page or one family of pages beyond what the shared frame does.
import { posts } from "../../lib.js";

const half = Math.ceil(posts.length / 2);
const postHook = (key) => {
  const i = posts.findIndex((p) => "blog/" + p.slug === key);
  return i < half ? () => import("./posts-a.js") : () => import("./posts-b.js");
};

const REPORT_HOOKS = {
  "research/orchestration-guide": () => import("./guide.js"),
  "research/agent-playbook": () => import("./playbook.js"),
  "research/hh-benchmark/claims": () => import("./claims.js"),
  "research/context-compaction-phase-2": () => import("./compaction.js"),
  "research/nova-skill-evaluations": () => import("./nova.js"),
};

/** The hook loader for a page key such as "blog/the-right-to-ship" or "research/ci-churn". */
export function hookFor(key) {
  if (key.startsWith("blog/")) return postHook(key);
  return REPORT_HOOKS[key] ?? (() => import("./reports.js"));
}
