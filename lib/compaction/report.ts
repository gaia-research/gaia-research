export type ReportSection = { id: string; label: string };
export type ReportPart = "methodology" | "receipts";

/** The jump list of each part. A label opens with the number, or the word, that its heading opens with. */
export const SECTIONS: Record<ReportPart, readonly ReportSection[]> = {
  methodology: [
    { id: "abstract", label: "Abstract" },
    { id: "sec-intro", label: "1. Introduction" },
    { id: "sec-methodology", label: "2. Methodology & Architecture" },
    { id: "sec-results", label: "3. Empirical Results" },
    { id: "sec-discussion", label: "4. Discussion & Conclusions" },
    { id: "sec-recommendations", label: "5. Recommendations" },
    { id: "sec-appendix", label: "6. Appendix & Receipts" },
    { id: "sec-references", label: "References" },
  ],
  receipts: [
    { id: "rec-matrix", label: "1. Executive Matrix" },
    { id: "rec-s1", label: "2. S1: Cold Return" },
    { id: "rec-s2", label: "3. S2: Warm Cache" },
    { id: "rec-s3", label: "4. S3: Reasoning Inflation" },
    { id: "rec-s4", label: "5. S4: Compaction Curve" },
    { id: "rec-s5", label: "6. S5: Quality & Retention" },
    { id: "rec-s6", label: "7. S6: 1M Endurance" },
    { id: "rec-provenance", label: "8. Session Manifest" },
  ],
};

const firstWord = (text: string) => text.trim().split(/\s/)[0];

/** The address of a heading: its entry in the jump list, or its own words. */
export function headingId(part: ReportPart, text: string): string {
  const listed = SECTIONS[part].find((s) => firstWord(s.label) === firstWord(text));
  return listed?.id ?? text.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/--+/g, "-").trim();
}

/**
 * The part of a file that the page prints: from the abstract on where there is one,
 * without the title. Prices are escaped so that they are not read as mathematics.
 */
export function reportText(markdown: string): string {
  const abstract = markdown.indexOf("> ### Abstract");
  return markdown
    .slice(Math.max(0, abstract))
    .split("\n")
    .filter((line) => !line.startsWith("# ") && !line.trim().startsWith("<!--"))
    .join("\n")
    .replace(/(`+)[\s\S]*?\1|(?<![$\\])\$(?=\d)/g, (found, code) => (code ? found : "\\$"))
    .trim();
}
