import { researchEntries, statusText, type ResearchEntry } from "@/data/research";
import { statusWord } from "@/components/Stamp";

/** The order of the groups. A status that is not listed here is still shown, after these. */
const ORDER = ["VRF", "REV", "ACT", "WIP", "PRP", "PLN"];
const PIN = /^PINNED\s*·\s*/;

export type LedgerItem = Omit<ResearchEntry, "status"> & {
  status: string;
  pinned: boolean;
  /** The type in sentence case, without the pin. */
  kind: string;
  /** Where an entry goes when it leaves the ledger; empty when it stays. */
  leads: string;
};

/** Pages that belong to an entry but have no entry of their own in the data. */
export const CHILDREN: Readonly<Record<string, readonly { href: string; label: string }[]>> = {
  "/research/hh-benchmark": [
    { href: "/research/hh-benchmark/claims", label: "Claim index: every public Arc I number and the record behind it" },
    { href: "/research/hh-benchmark/demo", label: "The three-minute demo" },
  ],
};

const sentence = (text: string) => text.charAt(0) + text.slice(1).toLowerCase();

function destination(href: string): string {
  if (href.startsWith("/research")) return "";
  if (/^https?:/.test(href)) return `opens ${new URL(href).hostname}`;
  if (href.startsWith("/labs")) return "opens in Labs";
  if (href.startsWith("/mcp")) return "opens the Gaia MCP page";
  return "opens outside the ledger";
}

export const items: readonly LedgerItem[] = researchEntries.map((entry) => ({
  ...entry,
  pinned: PIN.test(entry.type),
  kind: sentence(entry.type.replace(PIN, "")),
  leads: destination(entry.href),
}));

export const noun = (count: number) => (count === 1 ? "study" : "studies");
export const statusName = (status: string) => statusWord(status).toLowerCase();

/** An empty value means any. */
export const withStatus = (list: readonly LedgerItem[], status: string) => (status ? list.filter((item) => item.status === status) : list);
export const withKind = (list: readonly LedgerItem[], kind: string) => (kind ? list.filter((item) => item.kind === kind) : list);

const present = [...new Set(items.map((item) => item.status))];
export const statuses: readonly string[] = [...ORDER.filter((s) => present.includes(s)), ...present.filter((s) => !ORDER.includes(s))];

/** Fullest first. */
export const kinds: readonly string[] = [...new Set(items.map((item) => item.kind))]
  .sort((a, b) => withKind(items, b).length - withKind(items, a).length || a.localeCompare(b));

/** Every stamp the ledger can carry, whether or not an entry has it today. */
export const stampKeys: readonly string[] = [...ORDER, "DEP"].filter((status) => status in statusText);
