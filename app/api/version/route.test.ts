import { afterEach, describe, expect, it } from "vitest";
import { GET } from "./route";

const ENV_KEYS = [
  "WORKERS_CI_COMMIT_SHA",
  "CF_PAGES_COMMIT_SHA",
  "GITHUB_SHA",
  "NEXT_PUBLIC_GIT_COMMIT_SHA",
] as const;

const originalEnv = new Map<string, string | undefined>(
  ENV_KEYS.map((key) => [key, process.env[key]])
);

function clearCommitEnv() {
  for (const key of ENV_KEYS) {
    delete process.env[key];
  }
}

afterEach(() => {
  for (const key of ENV_KEYS) {
    const original = originalEnv.get(key);
    if (original === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = original;
    }
  }
});

describe("GET /api/version", () => {
  it("returns HTTP 200 JSON with commitSha, status ok, and no-store Cache-Control", async () => {
    clearCommitEnv();
    process.env.WORKERS_CI_COMMIT_SHA = "abc123def456";

    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe(
      "no-store, no-cache, must-revalidate"
    );

    const data = await res.json();
    expect(data).toEqual({
      commitSha: "abc123def456",
      status: "ok",
    });
  });

  it("prefers WORKERS_CI_COMMIT_SHA and falls back through CF_PAGES, GITHUB, NEXT_PUBLIC, then unknown", async () => {
    clearCommitEnv();
    process.env.NEXT_PUBLIC_GIT_COMMIT_SHA = "next-public-sha";
    expect((await (await GET()).json()).commitSha).toBe("next-public-sha");

    process.env.GITHUB_SHA = "github-sha";
    expect((await (await GET()).json()).commitSha).toBe("github-sha");

    process.env.CF_PAGES_COMMIT_SHA = "cf-pages-sha";
    expect((await (await GET()).json()).commitSha).toBe("cf-pages-sha");

    process.env.WORKERS_CI_COMMIT_SHA = "workers-ci-sha";
    expect((await (await GET()).json()).commitSha).toBe("workers-ci-sha");

    clearCommitEnv();
    process.env.WORKERS_CI_COMMIT_SHA = "   ";
    expect((await (await GET()).json()).commitSha).toBe("unknown");
  });
});
