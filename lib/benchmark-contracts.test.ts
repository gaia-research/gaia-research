import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const CONTRACTS_DIR = path.join(ROOT, "benchmarks", "contracts");
const REQUESTS_DIR = path.join(ROOT, "benchmarks", "requests");
const HARNESS_BIN = path.join(ROOT, "benchmarks", "harness", "gaia-bench.py");

describe("Nova benchmark contracts and request queue specifications", () => {
  it("parses all contract JSON Schemas cleanly", () => {
    const schemas = [
      "benchmark-request.v1.schema.json",
      "benchmark-result.v1.schema.json",
      "sandbox-qualification.v1.schema.json",
    ];
    for (const file of schemas) {
      const parsed = JSON.parse(fs.readFileSync(path.join(CONTRACTS_DIR, file), "utf8"));
      expect(parsed.$schema).toBe("http://json-schema.org/draft-07/schema#");
      expect(Array.isArray(parsed.required)).toBe(true);
    }
  });

  it("validates every queued request spec and its pinned fixture bundle hash", () => {
    const reqFiles = fs
      .readdirSync(REQUESTS_DIR)
      .filter((name) => name.startsWith("BREQ-") && name.endsWith(".json"));
    expect(reqFiles.length).toBeGreaterThanOrEqual(5);

    for (const file of reqFiles) {
      const fullPath = path.join(REQUESTS_DIR, file);
      const out = execFileSync(
        "python3",
        [HARNESS_BIN, "validate", "--request", fullPath, "--check-bundle-hash", "--repo-root", ROOT],
        { encoding: "utf8" },
      );
      const parsed = JSON.parse(out);
      expect(parsed.valid).toBe(true);
    }
  });
});
