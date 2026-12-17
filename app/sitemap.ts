import type { MetadataRoute } from "next";

const siteUrl = "https://research.gaiaskilltree.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, lastModified: new Date("2026-07-22"), changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/about`, lastModified: new Date("2026-07-29"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/blog`, lastModified: new Date("2026-07-22"), changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/blog/what-a-chatgpt-dot-can-do`, lastModified: new Date("2026-12-11"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/the-right-to-ship`, lastModified: new Date("2026-11-28"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/gaia-reach-bm25f`, lastModified: new Date("2026-11-26"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/research/gaia-reach-bm25f`, lastModified: new Date("2026-11-26"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/research/gaia-reach-bm25f/ledger`, lastModified: new Date("2026-11-26"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/economics-of-agentic-work`, lastModified: new Date("2026-10-26"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/missing-economic-scheduler`, lastModified: new Date("2026-10-26"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/cheapest-agent-not-cheapest-outcome`, lastModified: new Date("2026-10-22"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/research/agent-playbook`, lastModified: new Date("2026-11-07"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/research/agent-role-intelligence`, lastModified: new Date("2026-10-22"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/if-everything-can-be-recreated`, lastModified: new Date("2026-10-18"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/capability-amplification`, lastModified: new Date("2026-10-05"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/reflex-agents-and-classifiers`, lastModified: new Date("2026-09-26"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/orchestrator-tax-cold-cache`, lastModified: new Date("2026-09-14"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/dont-make-the-model-think-harder`, lastModified: new Date("2026-09-04"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/intent-md-spec-driven-agent-sdlc`, lastModified: new Date("2026-08-25"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/claude-5-system-prompt-shrink`, lastModified: new Date("2026-07-27"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/skill-evals`, lastModified: new Date("2026-07-22"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/daily-agent-radar-2026-07-24`, lastModified: new Date("2026-07-24"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/blog/yggdrasil-ii`, lastModified: new Date("2026-07-26"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/labs/context-diet`, lastModified: new Date("2026-07-22"), changeFrequency: "monthly", priority: 0.9 },
  ];
}
