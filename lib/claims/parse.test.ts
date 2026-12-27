import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { doorCost, parseClaimIndex, plain } from "./parse";
import { readStatus, tally } from "./status";

const index = parseClaimIndex(readFileSync("content/reports/hh-benchmark/claim-index.md", "utf8"));
const claims = index.sections.flatMap((s) => s.claims);
const byId = (id: string) => claims.find((c) => c.id === id)!;

describe("the published claim index", () => {
  it("has the rows of 2026-12-25", () => {
    expect(index.sections.map((s) => [s.letter, s.claims.length])).toEqual([["A", 6], ["B", 8], ["C", 8], ["D", 7]]);
    const of = (family: string) => claims.filter((c) => c.status.family === family).length;
    expect([claims.length, of("bound"), of("gap"), of("outside")]).toEqual([29, 14, 11, 4]);
  });

  it("gives every claim its own id and a listed status", () => {
    expect(new Set(claims.map((c) => c.id)).size).toBe(claims.length);
    expect(claims.filter((c) => c.status.key === "other")).toEqual([]);
  });

  it("finds the claims that are traced in part", () => {
    expect(claims.filter((c) => c.status.open).map((c) => c.id)).toEqual(["A3", "C6"]);
    expect(byId("A3").status).toMatchObject({ note: "(floors)", open: "‡ (native)" });
    expect(byId("C6").status).toMatchObject({ word: "RUN RECORD", note: "(67 → 66)", open: "public 74 → 73 unbacked" });
  });

  it("resolves every reference link and leaves no part out", () => {
    expect(JSON.stringify(index)).not.toMatch(/\]\[[\w-]+\]/);
    expect(byId("B2").record).toMatch(/^\[the same two records\]\(https:.*#L9-L10\)$/);
    expect(index.about).toContain("What this page is.");
    expect(index.vocabulary?.terms).toHaveLength(6);
    expect(index.parts.map((p) => p.title)).toEqual([
      "The three evidence classes (and which ones the gate can read)",
      "What this index does and does not settle",
    ]);
    expect(index.sections[3].intro).toMatch(/^Live run/);
  });

  it("reads the two floors of the door-cost figure from their claim", () => {
    const { product, benchmark } = doorCost(index);
    expect(byId("C1").text).toContain(`+${product - benchmark}`);
  });
});

describe("status cells", () => {
  it("keeps a status nobody listed, outside the evidence", () => {
    const status = readStatus("PENDING — soon");
    expect(status).toMatchObject({ word: "PENDING — soon", family: "outside", key: "other" });
    expect(tally([status], "outside")).toEqual([{ key: "other", word: "other", count: 1 }]);
  });

  it("drops the dash before a note, not the note", () => {
    expect(readStatus("NOT COMMITTED — declared")).toMatchObject({ key: "notcommitted", note: "declared", open: "" });
  });
});

it("reads the words of a cell without its marks", () => {
  expect(plain("**a** [`x.*.y`](https://e.x/) `[\"q\",\"r\"]` _b_")).toBe('a x.*.y ["q","r"] _b_');
});
