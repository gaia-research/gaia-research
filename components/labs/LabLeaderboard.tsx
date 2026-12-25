"use client";

// A lab's leaderboard, in a fold. Any lab passes its `kind`; Context Diet is the first
// to use it. Rows are asked for when the fold is first opened, and entries that beat
// the lab's own result are stamped.

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Pegs } from "@/components/Pegs";
import { fetchLeaderboard } from "@/lib/submissions/client";
import type { SubmissionKind, SubmissionRow } from "@/lib/submissions/types";

const num = (n: number) => n.toLocaleString("en-US");

type Board = "unopened" | "loading" | "failed" | SubmissionRow[];

export function LabLeaderboard({ id, kind, beatThreshold, limit = 10, children }: {
  id: string;
  kind: SubmissionKind;
  /** The lab's own reduction, in percent: the number to beat. */
  beatThreshold: number;
  limit?: number;
  /** How results get on this board. */
  children: ReactNode;
}) {
  const [board, setBoard] = useState<Board>("unopened");

  async function load() {
    setBoard("loading");
    setBoard((await fetchLeaderboard(kind, { orderBy: "reduction_pct", limit })) ?? "failed");
  }

  return (
    <details className="fold cdl-board-fold" id={id} onToggle={(event) => { if (event.currentTarget.open && board === "unopened") void load(); }}>
      <summary><span>Leaderboard</span> <span className="cdl-meta num">{`The number to beat is ${beatThreshold}%`}</span></summary>
      <div className="cdl-lb">
        {children}
        <div aria-live="polite">
          <BoardBody board={board} beatThreshold={beatThreshold} onRetry={load} />
        </div>
      </div>
    </details>
  );
}

function BoardBody({ board, beatThreshold, onRetry }: { board: Board; beatThreshold: number; onRetry: () => void }) {
  if (board === "unopened") return null;
  if (board === "loading") return <div className="state"><Pegs className="loading-pegs" /><p>Fetching results…</p></div>;
  if (board === "failed") {
    return (
      <div className="state" data-kind="error">
        <Pegs />
        <p><strong>The leaderboard didn’t load.</strong> The fault is on our side. There may be results we can’t show you right now.</p>
        <button type="button" className="btn" onClick={onRetry}>Try again</button>
      </div>
    );
  }
  if (board.length === 0) {
    return <div className="state"><Pegs /><p>{`Nobody has submitted a result yet. The number to beat is ${beatThreshold}%.`}</p></div>;
  }
  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Leaderboard">
      <table className="sheet-table cdl-board">
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Handle</th>
            <th scope="col">Reduction</th>
            <th scope="col">Before <Icon name="arrow" /> After</th>
            <th scope="col">Strategy</th>
            <th scope="col">Date</th>
          </tr>
        </thead>
        <tbody>
          {board.map((row, i) => {
            const reduction = row.reduction_pct ?? 0;
            return (
              <tr key={row.id}>
                <td>{i + 1}</td>
                <th scope="row">{row.handle || "anonymous"}</th>
                <td>{`${reduction.toFixed(1)}%`}{reduction >= beatThreshold && <>{" "}<span className="stamp" data-s="vrf">beat</span></>}</td>
                <td>{num(row.payload.tokensBefore)} <Icon name="arrow" /><span className="sr-only">to</span> {num(row.payload.tokensAfter)}</td>
                <td>{row.payload.verified ? "Verified public" : "Legacy"}</td>
                <td>{row.created_at.slice(0, 10)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
