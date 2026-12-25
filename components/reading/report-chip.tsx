import { statusWord } from "@/components/Stamp";
import type { LedgerStatus } from "@/data/research";

/**
 * The status of a report, as a stamp in its facts: the short key alone, with its
 * words as the tooltip and the spoken name. A `scope` narrows the claim and stays
 * in view beside the key, so the key never says more than the page does.
 */
export function StatusChip({ status, label = statusWord(status), scope }: { status: LedgerStatus; label?: string; scope?: string }) {
  return (
    <>
      <span className={`chip ${status.toLowerCase()}`} title={label}>
        <b aria-hidden="true">{status}</b> <span className="sr-only">{label}</span>
      </span>
      {scope && <> <span className="chip-scope">{scope}</span></>}
    </>
  );
}
