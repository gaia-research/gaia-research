export type Family = "bound" | "gap" | "outside";

export type ClaimStatus = {
  /** The status as the table writes it: "RUN RECORD". */
  word: string;
  family: Family;
  /** Names the status in the stylesheet and in the filters. */
  key: string;
  /** What the cell adds after the status. */
  note: string;
  /** The part of a traced claim that is still open. */
  open: string;
};

/** The address of a row: "#claim-a1". */
export const claimAnchor = (id: string) => `claim-${id.toLowerCase()}`;

export const FAMILIES: readonly { key: Family; name: string; line: string }[] = [
  { key: "bound", name: "Traced to a record", line: "Each one ends at a committed line, field or file you can open." },
  { key: "gap", name: "Declared gap", line: "Uncommitted, overstated or never measured, and marked that way." },
  { key: "outside", name: "Another program, or no figure", line: "Listed so that nothing is left out without saying so." },
];

/** Matched from the start of a status cell, in this order. */
const STATUSES: readonly [RegExp, Family, string][] = [
  [/^RECORD\b/, "bound", "record"],
  [/^RUN RECORD\b/, "bound", "run"],
  [/^cited by path\b/, "bound", "path"],
  [/^‡ UNCOMMITTED\b/, "gap", "uncommitted"],
  [/^NOT COMMITTED\b/, "gap", "notcommitted"],
  [/^NOT PROBED\b/, "gap", "notprobed"],
  [/^SOFTENED\b/, "gap", "softened"],
  [/^OUT OF SCOPE\b/, "outside", "scope"],
  [/^clean\b/, "outside", "clean"],
  [/^unchanged by KC9\b/, "outside", "unchanged"],
];
const OTHER = "other";

/** Reads the plain text of a status cell. */
export function readStatus(text: string): ClaimStatus {
  for (const [pattern, family, key] of STATUSES) {
    const word = text.match(pattern)?.[0];
    if (!word) continue;
    const note = text.slice(word.length).replace(/^\s*[—·]\s*/, "").trim();
    // A claim can be traced in one part and open in another: "RECORD (floors) + ‡ (native)".
    const split = family === "bound" && /‡|unbacked/.test(note) ? note.match(/^(.*?)\s[+·]\s+(.*)$/) : null;
    return { word, family, key, note: split ? split[1].trim() : note, open: split ? split[2] : "" };
  }
  return { word: text, family: "outside", key: OTHER, note: "", open: "" };
}

/** Each status in use within a family, in a fixed order, with the number of claims that carry it. */
export function tally(statuses: readonly ClaimStatus[], family: Family) {
  return [...STATUSES.map(([, , key]) => key), OTHER].flatMap((key) => {
    const found = statuses.filter((s) => s.family === family && s.key === key);
    return found.length ? [{ key, word: key === OTHER ? OTHER : found[0].word, count: found.length }] : [];
  });
}
