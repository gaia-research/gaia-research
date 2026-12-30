import type { MetadataRoute } from "next";
import { blogPosts } from "@/data/blog";

const SITE = "https://research.gaiaskilltree.com";

type Entry = { path: string; changed?: string; often?: "weekly" | "monthly"; weight: number };

// `changed` is the day the page's own content last changed. A page without a
// recorded day carries none, because a guess would mislead a crawler.
// /labs/supabase is left out: it is an internal tool, and whether search
// engines should be invited to it is an open question for the founder.
const PAGES: readonly Entry[] = [
  { path: "", changed: "2026-12-25", often: "weekly", weight: 1 },
  { path: "/about", changed: "2026-12-25", weight: 0.9 },
  { path: "/research", changed: "2026-12-25", often: "weekly", weight: 0.9 },
  { path: "/blog", changed: "2026-12-25", often: "weekly", weight: 0.8 },
  { path: "/labs", changed: "2026-12-25", weight: 0.8 },
  { path: "/mcp", changed: "2026-12-25", weight: 0.5 },
  { path: "/labs/context-diet", changed: "2026-12-25", weight: 0.9 },
  { path: "/labs/infinite-skill-craft", changed: "2026-12-25", weight: 0.8 },
  { path: "/research/agent-playbook", changed: "2026-11-07", weight: 0.8 },
  { path: "/research/orchestration-guide", weight: 0.8 },
  { path: "/research/agent-role-intelligence", changed: "2026-10-22", weight: 0.7 },
  { path: "/research/context-compaction-phase-2", weight: 0.7 },
  { path: "/research/ci-churn", weight: 0.7 },
  { path: "/research/cost", weight: 0.6 },
  { path: "/research/parallel-scouting", weight: 0.7 },
  { path: "/research/nova-skill-evaluations", weight: 0.7 },
  { path: "/research/hh-benchmark", weight: 0.8 },
  { path: "/research/hh-benchmark/claims", weight: 0.7 },
  { path: "/research/hh-benchmark/demo", weight: 0.6 },
  { path: "/research/gaia-reach-bm25f", changed: "2026-11-26", weight: 0.8 },
  { path: "/research/gaia-reach-bm25f/ledger", changed: "2026-11-26", weight: 0.7 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = blogPosts.map((post): Entry => ({ path: post.href, changed: isoDay(post.date), weight: 0.7 }));
  return [...PAGES, ...posts].map(({ path, changed, often = "monthly", weight }) => ({
    url: `${SITE}${path}`,
    ...(changed && { lastModified: new Date(changed) }),
    changeFrequency: often,
    priority: weight,
  }));
}

/** "December 11, 2026" as "2026-12-11". */
function isoDay(date: string): string {
  return new Date(`${date} 00:00 UTC`).toISOString().slice(0, 10);
}
