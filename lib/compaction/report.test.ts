import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { headingId, reportText, SECTIONS, type ReportPart } from "./report";

const read = (part: ReportPart) => reportText(readFileSync(`content/reports/context-compaction-phase-2/${part}.md`, "utf8"));
const headings = (part: ReportPart) => [...read(part).replace(/```[\s\S]*?```/g, "").matchAll(/^(?:> )?#{2,3} (.+)$/gm)].map((m) => m[1]);

describe("the compaction report", () => {
  it.each(["methodology", "receipts"] as const)("every entry of the jump list leads to one heading (%s)", (part) => {
    const ids = headings(part).map((text) => headingId(part, text));
    for (const { id } of SECTIONS[part]) expect(ids.filter((i) => i === id), id).toHaveLength(1);
  });

  it("no two headings of the whole report share an address", () => {
    const ids = (["methodology", "receipts"] as const).flatMap((part) => headings(part).map((text) => headingId(part, text)));
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it("escapes prices in prose and leaves code as typed", () => {
    expect(reportText("# T\n\n$1.25 and $x$, `$0.001`, \\$2")).toBe("\\$1.25 and $x$, `$0.001`, \\$2");
  });
});
