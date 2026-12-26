"use client";

import { useRef } from "react";
import { FilterChips } from "@/components/FilterChips";
import { Icon } from "@/components/Icon";
import { Pegs } from "@/components/Pegs";
import { statusWord } from "@/components/Stamp";
import { PinnedNote, StatusGroup } from "@/components/research/LedgerEntries";
import { items, kinds, noun, statuses, statusName, withKind, withStatus } from "@/components/research/ledger";
import { createSessionStore } from "@/lib/session-store";

type Filters = { status: string; kind: string };

const NONE: Filters = { status: "", kind: "" };
const filters = createSessionStore<Filters>("gaia:research", NONE, (saved) => ({
  status: statuses.find((status) => status === saved.status) ?? "",
  kind: kinds.find((kind) => kind === saved.kind) ?? "",
}));

export function ResearchLedger() {
  const { status, kind } = filters.useValue();
  const controls = useRef<HTMLDivElement>(null);

  const byStatus = withStatus(items, status);
  const byKind = withKind(items, kind);
  const list = withKind(byStatus, kind);
  const narrowed = status !== "" || kind !== "";

  /** The button that was pressed goes away; leave the keyboard on the row of filters it changed. */
  function clear(patch: Partial<Filters>, preventScroll = false) {
    filters.update(patch);
    const row = "status" in patch ? 0 : 1;
    controls.current?.querySelectorAll('[role="group"]')[row]?.querySelector("button")?.focus({ preventScroll });
  }

  return (
    <>
      <div className="rx-filter" role="group" aria-label="Filter the ledger" ref={controls}>
        <div className="rx-filter-row">
          <span className="rx-filter-name" id="rx-by-status">Status</span>
          {/* Each chip counts what it would show with the other filter as it stands. */}
          <FilterChips
            prefix="rx"
            aria-labelledby="rx-by-status"
            options={["", ...statuses].map((s) => ({ value: s, label: s ? statusWord(s) : "All", count: withStatus(byKind, s).length }))}
            value={status}
            noun={noun}
            inset={8}
            onChoose={(s) => filters.update({ status: s === status ? "" : s })}
          />
        </div>
        <div className="rx-filter-row">
          <span className="rx-filter-name" id="rx-by-type">Type</span>
          <FilterChips
            prefix="rx"
            aria-labelledby="rx-by-type"
            options={["", ...kinds].map((k) => ({ value: k, label: k || "All", count: withKind(byStatus, k).length }))}
            value={kind}
            noun={noun}
            inset={8}
            onChoose={(k) => filters.update({ kind: k === kind ? "" : k })}
          />
        </div>
      </div>

      <div className="rx-status">
        <p className="rx-count num" aria-live="polite" aria-atomic="true">
          {narrowed ? `${list.length} of ${items.length} studies` : `All ${items.length} studies`}
        </p>
        {narrowed && <button type="button" className="rx-clear" onClick={() => clear(NONE, true)}><Icon name="close" /><span>Clear</span></button>}
      </div>

      {list.filter((item) => item.pinned).map((item) => <PinnedNote key={item.href} item={item} />)}
      {statuses.map((s) => <StatusGroup key={s} status={s} items={withStatus(list, s)} />)}

      {list.length === 0 && (
        <div className="rx-empty state">
          <Pegs />
          <h2 className="t-title">No {kind.toLowerCase()} is stamped {statusName(status)}.</h2>
          <p>Each filter finds something on its own: {byStatus.length} under {statusWord(status)}, {byKind.length} under {kind}. Keep one, or clear both.</p>
          <div className="actions">
            <button type="button" className="btn btn-ink" onClick={() => clear(NONE)}>Clear both</button>
            <button type="button" className="btn" onClick={() => clear({ kind: "" })}>Keep {statusWord(status)}</button>
            <button type="button" className="btn" onClick={() => clear({ status: "" })}>Keep {kind}</button>
          </div>
        </div>
      )}
    </>
  );
}
