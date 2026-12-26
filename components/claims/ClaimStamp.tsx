import type { ClaimStatus, Family } from "@/lib/claims/status";

export const ClaimStamp = ({ status, family, children }: { status: string; family: Family; children: string }) => (
  <span className="stamp lg-stamp" data-k={status} data-f={family}>{children}</span>
);

/** The line from a claim to its record, with the status stamped on it. */
function Strand({ status, family, children }: { status: string; family: Family; children: string }) {
  return (
    <span className="lg-strand" data-f={family}>
      <i className="lg-dot" aria-hidden="true" /><i className="lg-line" aria-hidden="true" />
      <ClaimStamp status={status} family={family}>{children}</ClaimStamp>
      <i className="lg-line" aria-hidden="true" /><i className="lg-dot lg-end" aria-hidden="true" />
    </span>
  );
}

export function Tether({ status: { key, family, word, note, open } }: { status: ClaimStatus }) {
  return (
    <div className="lg-tether">
      <span className="sr-only">Status: </span>
      <Strand status={key} family={family}>{word}</Strand>
      {note && <span className="lg-note">{note}</span>}
      {open && <Strand status="part" family="gap">{open}</Strand>}
    </div>
  );
}

const OpenEnd = ({ x }: { x: number }) => (
  <>
    <path className="ln" d={`M${x} 6v13`} strokeDasharray="3.5 3" />
    <circle className="open" cx={x} cy="22.5" r="3.4" />
  </>
);

/** The same tether in small, for the map: closed at its record, or open where it stops. */
export function ClaimMark({ status }: { status: ClaimStatus }) {
  return (
    <svg viewBox={`0 0 ${status.open ? 22 : 16} 40`} aria-hidden="true">
      <circle className="dot" cx="8" cy="6" r="3.6" />
      {status.family === "gap"
        ? <OpenEnd x={8} />
        : <><path className="ln" d="M8 6v28" /><circle className="dot" cx="8" cy="34" r="3.6" /></>}
      {status.open && <><OpenEnd x={16} /><path className="ln" d="M8 6h8" /></>}
    </svg>
  );
}
