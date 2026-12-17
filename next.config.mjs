import { execSync } from "node:child_process";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

function resolveGitCommitSha() {
  const candidates = [
    process.env.WORKERS_CI_COMMIT_SHA,
    process.env.CF_PAGES_COMMIT_SHA,
    process.env.GITHUB_SHA,
    process.env.NEXT_PUBLIC_GIT_COMMIT_SHA,
  ];

  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (trimmed) return trimmed;
  }

  try {
    const sha = execSync("git rev-parse HEAD", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return sha || "unknown";
  } catch {
    return "unknown";
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_GIT_COMMIT_SHA: resolveGitCommitSha(),
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      // Keyword-friendly vanity URLs → canonical slugs
      {
        source: "/blog/skillopt",
        destination: "/blog/daily-agent-radar-2026-07-24",
        permanent: true,
      },
      {
        source: "/blog/skill-opt",
        destination: "/blog/daily-agent-radar-2026-07-24",
        permanent: true,
      },
      {
        source: "/blog/yggdrasil-2",
        destination: "/blog/yggdrasil-ii",
        permanent: true,
      },
      {
        source: "/blog/reasoning-effort",
        destination: "/blog/dont-make-the-model-think-harder",
        permanent: true,
      },
      {
        source: "/docs/idea-bank/empirical-agent-roles-and-capability-floors",
        destination: "/blog/cheapest-agent-not-cheapest-outcome",
        permanent: false,
      },
    ];
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /\.md$/,
      type: "asset/source",
    });
    return config;
  },
};

export default async function config(phase) {
  // The Cloudflare bridge is for `next dev` only. Loading it during a build
  // starts a remote Worker session and makes static builds require credentials.
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    try {
      const { initOpenNextCloudflareForDev } = await import("@opennextjs/cloudflare");
      await initOpenNextCloudflareForDev();
    } catch (e) {
      // Cloudflare credentials not available — dev server still works,
      // KV/D1/R2 bindings will be unavailable. Run `wrangler login` to enable.
      console.warn("[dev] Cloudflare bridge skipped (no credentials):", e?.message ?? e);
    }
  }

  return nextConfig;
}
